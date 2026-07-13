import type { Metadata } from "next";
import { Inter, Fraunces, Amiri } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import AlqmaStructuredData from "@/components/alqma/AlqmaStructuredData";
import { themeStyle } from "@/lib/themes";
import themeConfig from "@/data/theme.json";
import { company } from "@/lib/content";

/**
 * Código de verificación de Google Search Console. Pégalo aquí cuando lo tengas
 * (Search Console → Añadir propiedad → método "etiqueta HTML" → copia el valor
 * `content`). Déjalo vacío para no renderizar la etiqueta.
 */
const GOOGLE_SITE_VERIFICATION = "";

/**
 * Inter — alternativa abierta de gran calidad a SF Pro (estética Apple).
 * Se carga con next/font para un rendimiento óptimo y sin parpadeos.
 */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/**
 * Fraunces — serif editorial para titulares (contraste tipográfico premium
 * frente al sans del cuerpo). Variable: los pesos finos dan el aire "revista".
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz"],
});

/**
 * Amiri — serif árabe clásica (naskh) para titulares en AR, pareja natural de
 * Fraunces. El cuerpo árabe sigue usando la pila del sistema.
 */
const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-display-ar",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://new.alqmaceramic.com"),
  title: {
    default:
      "New Alqma Ceramic · القمة الجديدة للسيراميك — استيراد وتوزيع السيراميك الإسباني · ليبيا",
    template: "%s · New Alqma Ceramic",
  },
  description:
    "القمة الجديدة للسيراميك — استيراد وتوزيع أرقى العلامات الإسبانية للسيراميك والبورسلان وتجهيزات الحمّام في ليبيا. · New Alqma Ceramic — importer & distributor of premium Spanish ceramic, porcelain and bath brands in Libya. Retail division: Elhadiri Ceramic, Tripoli.",
  keywords: [
    "New Alqma Ceramic",
    "Alqma Ceramic",
    "القمة الجديدة للسيراميك",
    "القمة للسيراميك",
    "استيراد سيراميك",
    "توزيع سيراميك",
    "سيراميك إسباني",
    "سيراميك",
    "بورسلان",
    "بلاط",
    "سيراميك ليبيا",
    "طرابلس",
    "Elhadiri Ceramic",
    "الحضيري للسيراميك",
    "ceramic importer",
    "ceramic distributor",
    "Spanish ceramic",
    "porcelain tiles",
    "Spanish tiles",
    "azulejos",
    "porcelánico",
    "importador cerámica",
    "distribuidor cerámica",
    "ceramic Libya",
    "tiles Tripoli Libya",
  ],
  applicationName: "New Alqma Ceramic",
  authors: [{ name: "New Alqma Ceramic" }],
  creator: "New Alqma Ceramic",
  alternates: { canonical: "/" },
  // Etiquetas geográficas — refuerzan la localización (Tripoli, Libia) para
  // Bing y buscadores que las usan. LY-TB = código ISO de Trípoli.
  other: {
    "geo.region": "LY-TB",
    "geo.placename": "Tripoli",
    "geo.position": `${company.geo.lat};${company.geo.lng}`,
    ICBM: `${company.geo.lat}, ${company.geo.lng}`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Los iconos los aporta Next por convención de archivos: app/icon.png y
  // app/apple-icon.png (cuadrados, para que Google muestre el logo como favicon).
  openGraph: {
    title:
      "New Alqma Ceramic · القمة الجديدة للسيراميك — استيراد وتوزيع السيراميك الإسباني · ليبيا",
    description:
      "القمة الجديدة للسيراميك — استيراد وتوزيع أرقى العلامات الإسبانية للسيراميك والبورسلان في ليبيا. · Importer & distributor of premium Spanish ceramic in Libya.",
    type: "website",
    url: "https://new.alqmaceramic.com",
    siteName: "New Alqma Ceramic · القمة الجديدة للسيراميك",
    locale: "ar_LY",
    alternateLocale: ["en_US"],
    images: [
      {
        url: "/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "New Alqma Ceramic · القمة الجديدة للسيراميك — سيراميك إسباني في ليبيا",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "New Alqma Ceramic · القمة الجديدة للسيراميك — استيراد وتوزيع السيراميك الإسباني · ليبيا",
    description:
      "استيراد وتوزيع أرقى العلامات الإسبانية للسيراميك والبورسلان في ليبيا. · Importer & distributor of premium Spanish ceramic in Libya.",
    images: ["/og-cover.jpg"],
  },
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${inter.variable} ${fraunces.variable} ${amiri.variable}`}
      style={themeStyle(themeConfig.active)}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {/* Solo en dev: algunos navegadores (Brave iOS) inyectan un script de
            cartera cripto que falla con "window.ethereum…". No es código del
            sitio, pero el overlay de errores de Next lo muestra a pantalla
            completa. Este filtro lo silencia; en producción no hay overlay. */}
        {process.env.NODE_ENV === "development" && (
          <script
            dangerouslySetInnerHTML={{
              __html: `window.addEventListener("error",function(e){if(e.message&&e.message.indexOf("window.ethereum")!==-1){e.stopImmediatePropagation();}},true);`,
            }}
          />
        )}
        <AlqmaStructuredData />
        {/* Proveedor de idioma (ES/EN/AR) — aplica lang/dir al <html> en cliente */}
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
