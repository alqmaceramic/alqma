import { alqma } from "@/lib/alqma";

const SITE = alqma.site;

/**
 * JSON-LD de la matriz: Organization (Alqma) + WebSite + la división comercial
 * (Elhadiri Ceramic) como subOrganization con su propia web. Le dice a Google
 * quién es la empresa madre y cómo se relaciona con la tienda.
 */
export default function AlqmaStructuredData() {
  const phone = "+" + alqma.phone.replace(/[^\d]/g, ""); // E.164
  const sameAs = [
    alqma.socials.facebook,
    alqma.socials.instagram,
    alqma.socials.tiktok,
  ].filter(Boolean);

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE}/#org`,
      name: alqma.name,
      alternateName: alqma.nameAr,
      url: SITE,
      email: alqma.email,
      telephone: phone,
      description:
        "New Alqma Ceramic — importer & distributor of premium Spanish ceramic, porcelain and bath brands in Libya. · القمة الجديدة للسيراميك — استيراد وتوزيع أرقى العلامات الإسبانية للسيراميك في ليبيا.",
      knowsLanguage: ["ar", "en", "es"],
      sameAs,
      address: {
        "@type": "PostalAddress",
        streetAddress: alqma.address.en,
        addressLocality: alqma.city,
        addressCountry: alqma.country,
      },
      areaServed: { "@type": "Country", name: "Libya" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: phone,
        contactType: "customer service",
        areaServed: "LY",
        availableLanguage: ["Arabic", "English", "Spanish"],
      },
      subOrganization: { "@id": `${SITE}/#retail` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: alqma.name,
      alternateName: alqma.nameAr,
      inLanguage: ["ar", "en", "es"],
      publisher: { "@id": `${SITE}/#org` },
    },
    {
      "@type": ["Store", "HomeGoodsStore"],
      "@id": `${SITE}/#retail`,
      name: alqma.retail.name,
      url: alqma.retail.url,
      parentOrganization: { "@id": `${SITE}/#org` },
      telephone: phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: alqma.address.en,
        addressLocality: alqma.city,
        addressRegion: "Tripoli",
        addressCountry: alqma.country,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: alqma.geo.lat,
        longitude: alqma.geo.lng,
      },
      hasMap: alqma.maps,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: alqma.hours.days,
        opens: alqma.hours.opens,
        closes: alqma.hours.closes,
      },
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
