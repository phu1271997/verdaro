// Rule-based verifier agent. Deterministic scoring — no external API calls.
// Returns confidence 0-100 and a suggested USDC payout based on crop / location
// plausibility, GPS presence, and evidence hash. Verifier still signs the tx.

const CROP_REGIONS: Record<string, string[]> = {
  Robusta: ["dak lak", "gia lai", "lam dong", "dak nong", "kon tum", "buon ma thuot", "buon me thuot", "pleiku", "bao loc"],
  Arabica: ["son la", "dien bien", "lam dong", "lao cai", "quang tri", "cau dat", "khe sanh"],
  Pepper: ["binh phuoc", "dak lak", "dak nong", "gia lai", "ba ria", "vung tau", "phu quoc", "chu se"],
  Cocoa: ["ben tre", "tien giang", "dak lak", "dong nai", "ba ria", "vung tau"],
  Rice: [
    "can tho", "an giang", "dong thap", "long an", "kien giang", "soc trang",
    "bac lieu", "ca mau", "vinh long", "hau giang", "tien giang", "tra vinh",
    "ben tre", "thai binh", "nam dinh", "ninh binh", "hai duong", "hung yen",
    "mekong", "dbscl", "dong bang song cuu long",
  ],
};

const CROP_BASE_PAYOUT_USDC: Record<string, number> = {
  Robusta: 24,
  Arabica: 30,
  Pepper: 18,
  Cocoa: 22,
  Rice: 12,
};

const VN_BBOX = { latMin: 8.18, latMax: 23.39, lonMin: 102.14, lonMax: 109.47 };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function parseGps(coords: string): { lat: number; lon: number } | null {
  if (!coords) return null;
  const m = coords.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lon = Number(m[2]);
  if (isNaN(lat) || isNaN(lon)) return null;
  return { lat, lon };
}

export type VerifyScore = {
  verdict: "approve" | "reject";
  confidence: number; // 0-100
  suggestedPayout: number; // USDC
  reasons: { label: string; points: number; ok: boolean }[];
  summary: string;
};

export function scoreSubmission(input: {
  crop: string;
  location: string;
  gps?: string;
  imageHash?: string;
}): VerifyScore {
  const reasons: VerifyScore["reasons"] = [];
  const crop = input.crop.trim();
  const locNorm = normalize(input.location || "");
  const known = CROP_REGIONS[crop];

  // 1. Crop-region plausibility (40 pts)
  if (known && known.length) {
    const hit = known.find((r) => locNorm.includes(r));
    if (hit) {
      reasons.push({ label: `Crop "${crop}" matches region "${hit}"`, points: 40, ok: true });
    } else {
      reasons.push({ label: `Location does not match known ${crop} growing regions`, points: 0, ok: false });
    }
  } else {
    reasons.push({ label: `Crop "${crop}" not in known registry — partial trust`, points: 20, ok: true });
  }

  // 2. GPS present + inside Vietnam bbox (20 pts)
  const gps = parseGps(input.gps || "");
  if (gps) {
    const inVn =
      gps.lat >= VN_BBOX.latMin &&
      gps.lat <= VN_BBOX.latMax &&
      gps.lon >= VN_BBOX.lonMin &&
      gps.lon <= VN_BBOX.lonMax;
    reasons.push({
      label: inVn ? `GPS ${gps.lat.toFixed(3)}, ${gps.lon.toFixed(3)} inside Vietnam` : `GPS outside Vietnam bbox`,
      points: inVn ? 20 : 5,
      ok: inVn,
    });
  } else {
    reasons.push({ label: "No GPS coordinates provided", points: 0, ok: false });
  }

  // 3. Image evidence hash present (20 pts)
  if (input.imageHash && input.imageHash.length >= 32) {
    reasons.push({ label: "SHA-256 evidence hash attached", points: 20, ok: true });
  } else {
    reasons.push({ label: "Missing evidence image hash", points: 0, ok: false });
  }

  // 4. Location text quality (10 pts)
  if (locNorm.length >= 3) {
    reasons.push({ label: "Location text provided", points: 10, ok: true });
  } else {
    reasons.push({ label: "Location text too short", points: 0, ok: false });
  }

  // 5. Crop is a recognised name (10 pts)
  if (crop && CROP_BASE_PAYOUT_USDC[crop] !== undefined) {
    reasons.push({ label: `Recognised crop with baseline payout`, points: 10, ok: true });
  } else {
    reasons.push({ label: `Non-standard crop — fallback payout`, points: 5, ok: true });
  }

  const confidence = Math.min(100, Math.max(0, reasons.reduce((sum, r) => sum + r.points, 0)));
  const verdict: VerifyScore["verdict"] = confidence >= 70 ? "approve" : "reject";
  const baseRate = CROP_BASE_PAYOUT_USDC[crop] ?? 15;
  const suggestedPayout = verdict === "approve" ? Number((baseRate * (confidence / 100)).toFixed(2)) : 0;

  const summary =
    verdict === "approve"
      ? `Verifier agent recommends APPROVE at ${confidence}% confidence → ${suggestedPayout} USDC.`
      : `Verifier agent recommends REJECT — confidence ${confidence}% below 70% threshold.`;

  return { verdict, confidence, suggestedPayout, reasons, summary };
}

export function parseEvidenceRef(ref: string): { imageHash?: string; gps?: string; co2e?: string } {
  const out: { imageHash?: string; gps?: string; co2e?: string } = {};
  if (!ref) return out;
  for (const part of ref.split("|").map((p) => p.trim())) {
    if (part.startsWith("sha256:")) out.imageHash = part.slice(7).trim();
    else if (part.startsWith("gps:")) out.gps = part.slice(4).trim();
    else if (part.startsWith("co2e:")) out.co2e = part.slice(5).trim();
  }
  return out;
}

