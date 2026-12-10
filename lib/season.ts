import { sha256, stringToHex, toHex, type Address, type Hash } from "viem";
import { CROPS, REGIONS } from "./verify";

export const MILESTONES = [
  { id: "before", title: "Before the change", hint: "Show the plot before starting the practice." },
  { id: "after", title: "After the change", hint: "Show what changed. Use the same viewpoint if possible." },
  { id: "followUp", title: "Follow-up", hint: "Return later to show how the practice held up." },
] as const;
export const PRACTICES = ["Mulching", "Cover crops", "Shade trees", "Other practice"] as const;
export const PHOTO_ACCEPT = "image/*";
export const NOTE_LIMIT = 200;

type MilestoneId = (typeof MILESTONES)[number]["id"];
type Milestone = { date: string; note: string; photoHash: Hash | null };
export type SeasonDraft = {
  crop: number;
  region: number;
  practice: string;
  milestones: Record<MilestoneId, Milestone>;
};
export type SeasonDossier = Omit<SeasonDraft, "milestones"> & {
  format: "verdaro-season-v1";
  milestones: Record<MilestoneId, Milestone & { photoHash: Hash }>;
};

export function emptyDraft(): SeasonDraft {
  return {
    crop: 0, region: 0, practice: "",
    milestones: {
      before: { date: "", note: "", photoHash: null },
      after: { date: "", note: "", photoHash: null },
      followUp: { date: "", note: "", photoHash: null },
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isHash(value: unknown): value is Hash {
  return typeof value === "string" && /^0x[\da-f]{64}$/.test(value);
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function readSeasonDraft(value: unknown): SeasonDraft {
  if (!isRecord(value) || !isRecord(value.milestones)) throw new Error("Invalid season record.");
  const { crop, region, practice, milestones } = value;
  if (
    typeof crop !== "number" || !Number.isInteger(crop) || crop < 0 || crop >= CROPS.length
    || typeof region !== "number" || !Number.isInteger(region) || region < 0 || region >= REGIONS.length
    || typeof practice !== "string" || (practice !== "" && !PRACTICES.some((option) => option === practice))
  ) throw new Error("The season record has an invalid crop, region, or farm practice.");

  const draft = emptyDraft();
  for (const { id } of MILESTONES) {
    const milestone = milestones[id];
    if (!isRecord(milestone)) throw new Error("The season record is missing a milestone.");
    const { date, note, photoHash } = milestone;
    if (
      typeof date !== "string" || (date !== "" && !validDate(date))
      || typeof note !== "string" || note.length > NOTE_LIMIT
      || (photoHash !== null && !isHash(photoHash))
    ) throw new Error("A milestone has an invalid date, note, or photo fingerprint.");
    draft.milestones[id] = { date, note, photoHash };
  }
  return { ...draft, crop, region, practice };
}

export function completeSeason(draft: SeasonDraft): SeasonDossier {
  const { crop, region, practice, milestones } = readSeasonDraft(draft);
  const { before, after, followUp } = milestones;
  if (!crop || !region || !practice) throw new Error("Choose a crop, growing area, and practice.");
  if (!before.date || !after.date || !followUp.date || !before.photoHash || !after.photoHash || !followUp.photoHash) {
    throw new Error("Add a date and photo for each of the three milestones.");
  }
  if (!(before.date < after.date && after.date < followUp.date)) {
    throw new Error("Choose dates in order, with each milestone on a later day.");
  }
  if (followUp.date > new Date().toISOString().slice(0, 10)) {
    throw new Error("Use dates for milestones that have already taken place.");
  }
  if (new Set([before.photoHash, after.photoHash, followUp.photoHash]).size !== 3) {
    throw new Error("Choose a different photo for each milestone.");
  }
  return {
    format: "verdaro-season-v1", crop, region, practice,
    milestones: {
      before: { ...before, photoHash: before.photoHash },
      after: { ...after, photoHash: after.photoHash },
      followUp: { ...followUp, photoHash: followUp.photoHash },
    },
  };
}

export function seasonFingerprint(dossier: SeasonDossier, farmer: Address): Hash {
  const canonical = completeSeason(dossier);
  // Explicit domain and fixed field order distinguish season records from legacy photo hashes.
  const payload = JSON.stringify([
    canonical.format, farmer.toLowerCase(), canonical.crop, canonical.region, canonical.practice,
    MILESTONES.map(({ id }) => {
      const { date, note, photoHash } = canonical.milestones[id];
      return [id, date, note, photoHash];
    }),
  ]);
  return sha256(stringToHex(payload));
}

export async function readSeasonFile(file: File): Promise<SeasonDossier> {
  if (file.size > 8192) throw new Error("Choose a Verdaro season record under 8 KB.");
  let value: unknown;
  try {
    value = JSON.parse(await file.text());
  } catch {
    throw new Error("Choose a Verdaro season record in JSON format.");
  }
  if (!isRecord(value) || value.format !== "verdaro-season-v1") throw new Error("Unsupported season record format.");
  return completeSeason(readSeasonDraft(value));
}

export async function photoFingerprint(file: File): Promise<Hash> {
  if (!file.size || file.size > 20 * 1024 * 1024) throw new Error("Choose a photo under 20 MB.");
  // Decode the file so a renamed JSON record cannot be passed as a legacy photo.
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth) throw new Error("Invalid image dimensions.");
  } catch {
    throw new Error("Could not open this photo. Try a JPEG, PNG, or WebP image.");
  } finally {
    URL.revokeObjectURL(url);
  }
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return toHex(new Uint8Array(digest));
}
