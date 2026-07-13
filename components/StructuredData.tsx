import { company } from "@/lib/content";

const SITE = "https://elhadiriceramic.com";

/**
 * Datos estructurados (JSON-LD) para Google: vincula el sitio con el negocio
 * local, sus redes sociales y su ficha de Google Maps. Ayuda a que aparezca en
 * la búsqueda y a relacionar la web con el perfil de Google Business / Maps.
 */
export default function StructuredData() {
  const phone = "+" + company.phone.replace(/[^\d]/g, ""); // E.164
  const sameAs = [
    company.socials.facebook,
    company.socials.instagram,
    company.socials.tiktok,
  ].filter(Boolean);

  const description =
    "الحضيري للسيراميك الإسباني في طرابلس — سيراميك وبورسلان إسباني فاخر: أرضيات، كسوات جدران، حمّامات ومطابخ. · Premium Spanish ceramic & porcelain tiles, bathrooms and fixtures.";

  // Grafo enlazado: la marca (Organization) + el sitio (WebSite) + la tienda
  // local (Store). Le dice a Google que es UNA marca reconocible que atiende a
  // toda Libia, en tres idiomas, con su ficha de Maps y redes sociales.
  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE}/#org`,
      name: company.name,
      alternateName: company.nameAr,
      url: SITE,
      logo: `${SITE}/logo.png`,
      image: `${SITE}/og-cover.jpg`,
      email: company.email,
      telephone: phone,
      knowsLanguage: ["ar", "en", "es"],
      sameAs,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: phone,
        contactType: "customer service",
        areaServed: "LY",
        availableLanguage: ["Arabic", "English", "Spanish"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: company.name,
      alternateName: company.nameAr,
      inLanguage: ["ar", "en", "es"],
      publisher: { "@id": `${SITE}/#org` },
    },
    {
      "@type": ["Store", "HomeGoodsStore"],
      "@id": `${SITE}/#business`,
      name: company.name,
      alternateName: company.nameAr,
      description,
      url: SITE,
      logo: `${SITE}/logo.png`,
      image: `${SITE}/og-cover.jpg`,
      telephone: phone,
      email: company.email,
      parentOrganization: { "@id": `${SITE}/#org` },
      brand: { "@id": `${SITE}/#org` },
      address: {
        "@type": "PostalAddress",
        streetAddress: company.address.en,
        addressLocality: company.city,
        addressRegion: "Tripoli",
        addressCountry: company.country,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: company.geo.lat,
        longitude: company.geo.lng,
      },
      // Atiende a toda Libia (primario) y a la ciudad de Trípoli (local).
      areaServed: [
        { "@type": "Country", name: "Libya" },
        { "@type": "City", name: "Tripoli" },
      ],
      currenciesAccepted: "LYD",
      sameAs,
      hasMap: company.maps,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: company.hours.days,
        opens: company.hours.opens,
        closes: company.hours.closes,
      },
      priceRange: "$$",
    },
  ];

  const data = { "@context": "https://schema.org", "@graph": graph };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
