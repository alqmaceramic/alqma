import type { MetadataRoute } from "next";

const SITE = "https://new.alqmaceramic.com";

/**
 * sitemap.xml — el sitio de Alqma es una one-page informativa: solo se indexa
 * la portada. Las páginas heredadas del sitio comercial (/galeria, /catalogo,
 * /blog) siguen desplegadas pero fuera del sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
