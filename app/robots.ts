import type { MetadataRoute } from "next";
import { crawlerDisallow, resolveSiteOrigin } from "@/lib/site-seo";

export default function robots(): MetadataRoute.Robots {
  const origin = resolveSiteOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: crawlerDisallow,
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
