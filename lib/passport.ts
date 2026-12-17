import { formatUnits, parseUnits, sha256, stringToHex } from "viem";

export const COOPERATIVE = "Buôn Ma Thuột Coffee Cooperative";
export const ORIGIN = "Đắk Lắk, Việt Nam";
export const DISPLAY_ORIGIN = "Đắk Lắk, Vietnam";
export const GRADES = ["Robusta Grade 1", "Robusta Grade 2", "Arabica Grade 1"] as const;
export const CROPS = ["Robusta", "Arabica"] as const;
export const CUSTODIANS = ["Farmer", "Cooperative", "Exporter"] as const;
export const DEMO_FEE_BPS = 250;
export const REVIEW_DAYS = 7;
export const PREMIUM_STATUS = ["Unlisted", "Funded", "Accepted", "Delivered", "Settled", "Refunded"] as const;

export type Grade = typeof GRADES[number];
export type Crop = typeof CROPS[number];
export type Custodian = typeof CUSTODIANS[number];
export type Plot = {
  id: string; crop: Crop; lat: number; lng: number; areaHa: number;
  polygon?: [number, number][]; legalityRef: string; landUseRef: string;
};
export type Custody = { holder: Custodian; date: string; ref: string };
export type Lot = {
  id: string; kg: number; grade: Grade; moisture: number; harvestStart: string; harvestEnd: string;
  plotIds: string[]; custody: Custody[]; salt: string; sample: boolean;
};
export type OrderStatus = Exclude<typeof PREMIUM_STATUS[number], "Unlisted">;
export type Order = {
  id: string; kg: number; grade: Grade; from: string; to: string; rate: string; status: OrderStatus;
  lotId?: string; hash?: `0x${string}`; deliveredKg?: number; approvedKg?: number;
};
export type Workspace = { plots: Plot[]; lots: Lot[]; orders: Order[] };

export function today() { return new Date().toISOString().slice(0, 10); }

export function shiftDay(day: string, days: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function validDay(day: unknown): day is string {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

export function positiveInt(value: FormDataEntryValue | number | null, max = 1_000_000) {
  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 1 || count > max) throw new Error("Enter a valid whole number.");
  return count;
}

export function premiumRate(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !/^\d{1,5}(\.\d{1,6})?$/.test(value)) throw new Error("Enter a premium with up to 6 decimal places.");
  const rate = parseUnits(value, 6);
  if (rate <= 0n) throw new Error("The premium must be greater than zero.");
  return rate.toString();
}

export const usdc = (units: bigint) => formatUnits(units, 6) + " USDC";
type PremiumTerms = Pick<Order, "kg" | "rate">;

export const premium = (order: PremiumTerms, kg = order.kg) => BigInt(order.rate) * BigInt(kg);
export const makeId = (prefix: string) => prefix + "-" + crypto.randomUUID().slice(0, 12).toUpperCase();

export function settleAmounts(order: PremiumTerms, kg: number) {
  const gross = premium(order, kg);
  const fee = gross * BigInt(DEMO_FEE_BPS) / 10_000n;
  return { cooperative: gross - fee, fee, refund: premium(order) - gross };
}

export function parsePolygon(input: string): Plot["polygon"] {
  if (!input.trim()) return undefined;
  const polygon: unknown = JSON.parse(input);
  if (!Array.isArray(polygon) || polygon.length < 4 || polygon.length > 100 || !polygon.every(
    (point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
      && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90,
  )) throw new Error("Provide at least three vertices and a closing point as [longitude, latitude] pairs.");
  const first = polygon[0];
  const last = polygon[polygon.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1] || new Set(polygon.slice(0, -1).map(String)).size < 3) throw new Error("The polygon must have three distinct vertices and a closed ring.");
  return polygon;
}

export function evidenceBundle(lot: Lot, plots: Plot[]) {
  const sources = lot.plotIds.map((id) => {
    const plot = plots.find((item) => item.id === id);
    if (!plot) throw new Error("A source plot is missing.");
    return {
      plotId: plot.id,
      crop: plot.crop,
      areaHa: plot.areaHa,
      geolocation: plot.polygon
        ? { type: "Polygon", coordinates: [plot.polygon] }
        : { type: "Point", coordinates: [plot.lng, plot.lat] },
      legalityEvidenceRef: plot.legalityRef,
      landUseEvidenceRef: plot.landUseRef,
    };
  });
  return {
    schema: "verdaro-lot-v1", environment: "demo", lotId: lot.id, country: "VN", region: ORIGIN,
    harvestStart: lot.harvestStart, harvestEnd: lot.harvestEnd, netMassKg: lot.kg,
    grade: lot.grade, moisturePercent: lot.moisture, sources,
    custody: lot.custody.map(({ holder, date, ref }) => ({ holder, date, ref })), salt: lot.salt,
  };
}

const evidenceHash = (lot: Lot, plots: Plot[]) => sha256(stringToHex(JSON.stringify(evidenceBundle(lot, plots))));

type PassportFields = Pick<Lot, "id" | "kg" | "grade" | "moisture" | "harvestStart" | "harvestEnd">
  & { custody: Pick<Custody, "holder" | "date">[] };

function commitment(passport: PassportFields, privateHash: `0x${string}`) {
  return sha256(stringToHex(JSON.stringify([
    "verdaro-passport-v1", passport.id, ORIGIN, COOPERATIVE, passport.kg, passport.grade, passport.moisture,
    passport.harvestStart, passport.harvestEnd, passport.custody.map(({ holder, date }) => [holder, date]), privateHash,
  ])));
}

export const passportHash = (lot: Lot, plots: Plot[]) => commitment(lot, evidenceHash(lot, plots));

export function verificationChecks(lot: Lot, plots: Plot[], order?: Order) {
  const sources = lot.plotIds.map((id) => plots.find((plot) => plot.id === id));
  return [
    { text: "All source plots have geolocation", ready: sources.length > 0 && sources.every((plot) => plot && (plot.areaHa <= 4 || plot.polygon)) },
    { text: "Harvest dates cover the lot", ready: validDay(lot.harvestStart) && validDay(lot.harvestEnd) && lot.harvestStart <= lot.harvestEnd },
    { text: "Producer, cooperative and exporter handovers are recorded", ready: lot.custody.length === 3 },
    { text: "Legality and land-use evidence references are present", ready: sources.length > 0 && sources.every((plot) => plot?.legalityRef && plot.landUseRef) },
    { text: "Lot grade and delivery weight agree with the order", ready: !order || (lot.grade === order.grade && (order.deliveredKg ?? 0) > 0 && order.deliveredKg! <= Math.min(lot.kg, order.kg)) },
  ];
}

type PublicCustody = { holder: Custodian; date: string };
export type PublicPassport = PassportFields & {
  evidenceHash: `0x${string}`; hash: `0x${string}`; premiumStatus: typeof PREMIUM_STATUS[number]; sample: boolean;
};

export function publicPassport(lot: Lot, workspace: Workspace): PublicPassport {
  const order = workspace.orders.find(({ lotId }) => lotId === lot.id);
  const { id, kg, grade, moisture, harvestStart, harvestEnd, sample } = lot;
  const privateHash = evidenceHash(lot, workspace.plots);
  return {
    id, kg, grade, moisture, harvestStart, harvestEnd, sample,
    custody: lot.custody.map(({ holder, date }) => ({ holder, date })),
    evidenceHash: privateHash, hash: commitment(lot, privateHash), premiumStatus: order?.status ?? "Unlisted",
  };
}

export function shareFragment(passport: PublicPassport) {
  const bytes = new TextEncoder().encode(JSON.stringify(passport));
  return "#p=" + btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function readShare(id: string, fragment: string): PublicPassport | undefined {
  if (!/^#p=[A-Za-z0-9_-]{1,1700}$/.test(fragment)) return undefined;
  try {
    const raw = atob(fragment.slice(3).replaceAll("-", "+").replaceAll("_", "/"));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, (byte) => byte.charCodeAt(0))));
    if (
      data.id !== id || !Number.isSafeInteger(data.kg) || data.kg <= 0 || !GRADES.includes(data.grade)
      || !Number.isFinite(data.moisture) || data.moisture < 0 || data.moisture > 100
      || !validDay(data.harvestStart) || !validDay(data.harvestEnd) || data.harvestStart > data.harvestEnd
      || !/^0x[0-9a-f]{64}$/.test(data.hash) || !/^0x[0-9a-f]{64}$/.test(data.evidenceHash)
      || !PREMIUM_STATUS.includes(data.premiumStatus)
      || !Array.isArray(data.custody) || !data.custody.length || data.custody.length > 3
      || !data.custody.every((item: PublicCustody, index: number) => item.holder === CUSTODIANS[index] && validDay(item.date))
    ) return undefined;
    const passport: PublicPassport = {
      id, kg: data.kg, grade: data.grade, moisture: data.moisture, harvestStart: data.harvestStart,
      harvestEnd: data.harvestEnd, sample: data.sample === true, hash: data.hash, premiumStatus: data.premiumStatus,
      evidenceHash: data.evidenceHash,
      custody: data.custody.map(({ holder, date }: PublicCustody) => ({ holder, date })),
    };
    return commitment(passport, passport.evidenceHash) === passport.hash ? passport : undefined;
  } catch { return undefined; }
}

export function downloadEvidence(lot: Lot, plots: Plot[], format: "json" | "csv") {
  const evidence = evidenceBundle(lot, plots);
  const hash = passportHash(lot, plots);
  const custodyIds = evidence.custody.map(({ ref }) => ref).join(" | ");
  const table = [
    ["lot_id", "country", "net_kg", "grade", "harvest_start", "harvest_end", "plot_id", "area_ha", "geolocation_geojson", "legality_ref", "land_use_ref", "custody_refs", "passport_sha256"],
    ...evidence.sources.map((plot) => [
      lot.id, evidence.country, lot.kg, lot.grade, lot.harvestStart, lot.harvestEnd, plot.plotId, plot.areaHa,
      JSON.stringify(plot.geolocation), plot.legalityEvidenceRef, plot.landUseEvidenceRef, custodyIds, hash,
    ]),
  ];
  const csv = table.map((row) => row.map((value) => {
    const cell = String(value);
    const safe = /^[=+@-]/.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  const content = format === "json" ? JSON.stringify({ ...evidence, evidenceHash: evidenceHash(lot, plots), passportHash: hash }, null, 2) : csv;
  const url = URL.createObjectURL(new Blob([content], { type: format === "json" ? "application/json" : "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = lot.id + "-eudr-data." + format;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
