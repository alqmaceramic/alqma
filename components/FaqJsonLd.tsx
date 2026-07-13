import { faqItems } from "@/lib/faq";

/**
 * JSON-LD FAQPage — en árabe (idioma primario del sitio y del HTML por defecto,
 * que es lo que rastrea Google). Refleja el mismo contenido visible de <Faq />.
 * Renderizado en servidor para que esté en el HTML inicial.
 */
export default function FaqJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((it) => ({
      "@type": "Question",
      name: it.q.ar,
      acceptedAnswer: { "@type": "Answer", text: it.a.ar },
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
