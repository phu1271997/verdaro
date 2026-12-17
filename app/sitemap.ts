import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/whitepaper", "/launch", "/cooperative", "/buyer", "/passport/DL-2601"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
