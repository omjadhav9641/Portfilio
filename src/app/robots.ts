import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { profile } = await getPortfolioContent();
  const baseUrl = profile.siteUrl.replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/keystatic/", "/admin/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
