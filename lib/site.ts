const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "verdaro-arc.vercel.app";

export const siteUrl = new URL("https://" + productionHost);
export const taglineLead = "Real-world farm payments";
export const taglineNetwork = "on Arc Mainnet";
export const siteTagline = `${taglineLead} ${taglineNetwork}`;
