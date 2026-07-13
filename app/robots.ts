import type { MetadataRoute } from "next";

const SITE = "https://new.alqmaceramic.com";

/** robots.txt — permite rastrear todo salvo el panel /admin y la API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
