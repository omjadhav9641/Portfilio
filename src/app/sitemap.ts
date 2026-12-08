import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profile } = await getPortfolioContent();
  const baseUrl = profile.siteUrl.replace(/\/$/, "");

  return [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-08"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
