import type { MetadataRoute } from "next";
import { indexablePages, resolveSiteOrigin } from "@/lib/site-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = resolveSiteOrigin();
  return indexablePages().map((page) => ({
    url: `${origin}${page.path}`,
    changeFrequency: page.path === "/" ? "weekly" : "monthly",
    priority: page.priority,
  }));
}
