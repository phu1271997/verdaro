// IDs are permanent on-chain values. Index 0 is reserved by VerdaroRegistry.
export const CROPS = ["", "Robusta", "Arabica", "Pepper", "Cocoa", "Rice", "Other"] as const;
export const REGIONS = [
  "", "Đắk Lắk", "Gia Lai", "Lâm Đồng", "Central Highlands (other)", "Northwest Highlands",
  "North Central Coast", "Southeast", "Mekong Delta", "Red River Delta", "South Central Coast",
  "Northeast", "Other region",
] as const;

const CROP_REGIONS: ReadonlyArray<readonly number[]> = [
  [], [1, 2, 3, 4], [3, 5, 6, 11], [1, 2, 4, 7, 8], [1, 7, 8], [8, 9], [],
];
const BASE_PAYOUT = [0, 24, 30, 18, 22, 12, 0];

export function scoreSubmission(crop: number, region: number) {
  const matches = CROP_REGIONS[crop]?.includes(region) ?? false;
  return {
    summary: matches
      ? "Listed growing area for this crop. Review the evidence independently."
      : "This crop and region need manual review.",
    suggestedPayout: matches ? (BASE_PAYOUT[crop] ?? 0) : 0,
  };
}
