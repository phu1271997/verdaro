const host = process.env.VERCEL_URL ?? "localhost:3000";
export const siteUrl = new URL((process.env.VERCEL_URL ? "https://" : "http://") + host);
export const siteTagline = "Coffee lot passports and USDC escrow";
export const taglineLead = "A passport for every coffee lot.";
export const taglineNetwork = "Premium escrow on Arc";
