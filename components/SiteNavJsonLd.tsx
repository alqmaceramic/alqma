const SITE = "https://elhadiriceramic.com";

/**
 * SiteNavigationElement (JSON-LD) — declara las secciones principales del sitio
 * para ayudar a Google a entender la estructura (insumo para posibles sitelinks).
 * Nombres en árabe (idioma primario). No garantiza sitelinks: Google los genera
 * de forma algorítmica, pero esto le da una señal clara de la navegación.
 */
const NAV: { name: string; url: string }[] = [
  { name: "الرئيسية", url: `${SITE}/` },
  { name: "الفئات", url: `${SITE}/#categorias` },
  { name: "المعرض", url: `${SITE}/galeria` },
  { name: "الكتالوج", url: `${SITE}/catalogo` },
  { name: "المدوّنة", url: `${SITE}/blog` },
  { name: "من نحن", url: `${SITE}/#nosotros` },
  { name: "اتصل بنا", url: `${SITE}/#contacto` },
];

export default function SiteNavJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": NAV.map((item, i) => ({
      "@type": "SiteNavigationElement",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
