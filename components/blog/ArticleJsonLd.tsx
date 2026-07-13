import { getArticle } from "@/lib/blog";
import { company } from "@/lib/content";

const SITE = "https://elhadiriceramic.com";

/**
 * JSON-LD BlogPosting (en árabe = idioma primario crawleado). Renderizado en
 * servidor para que esté en el HTML inicial del artículo.
 */
export default function ArticleJsonLd({ slug }: { slug: string }) {
  const a = getArticle(slug);
  if (!a) return null;

  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title.ar,
    description: a.excerpt.ar,
    inLanguage: "ar",
    datePublished: a.date,
    dateModified: a.date,
    mainEntityOfPage: `${SITE}/blog/${a.slug}`,
    image: `${SITE}/og-cover.jpg`,
    author: { "@type": "Organization", name: company.name, url: SITE },
    publisher: {
      "@type": "Organization",
      name: company.name,
      logo: { "@type": "ImageObject", url: `${SITE}/logo.png` },
    },
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
