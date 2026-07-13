import type { Lang } from "@/lib/i18n";
import { company as elhadiri } from "@/lib/content";
import alqmaContent from "@/data/alqma-content.json";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Alqma Ceramic — empresa matriz (alqmaceramic.com)
 * ─────────────────────────────────────────────────────────────────────────────
 *  Los TEXTOS de la one-page viven en data/alqma-content.json (editable desde
 *  el panel /admin, pestaña "Page content"); aquí quedan los datos de empresa
 *  y los tipos. El contacto se comparte con la división comercial (Elhadiri
 *  Ceramic), por eso se reutiliza `company`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const alqma = {
  name: "New Alqma Ceramic",
  /** Nombre comercial en árabe (confirmado por el cliente). */
  nameAr: "القمة الجديدة للسيراميك",
  /** Dominio canónico = el subdominio. El apex alqmaceramic.com y www
   *  redirigen aquí (308 desde Vercel); todas las URLs canónicas apuntan
   *  al subdominio para no dividir la señal SEO. */
  site: "https://new.alqmaceramic.com",
  email: "new@alqmaceramic.com",
  phone: elhadiri.phone,
  whatsapp: elhadiri.whatsapp,
  address: elhadiri.address,
  city: elhadiri.city,
  country: elhadiri.country,
  geo: elhadiri.geo,
  hours: elhadiri.hours,
  socials: elhadiri.socials,
  maps: elhadiri.maps,
  /** División comercial (tienda / catálogo al público). */
  retail: { name: "Elhadiri Ceramic", url: "https://elhadiriceramic.com" },
};

export type AlqmaCopy = {
  /** Etiquetas de navegación — el orden coincide con los ids de sección. */
  nav: { label: string; href: string }[];
  hero: {
    eyebrow: string;
    /** Titular en dos líneas: la segunda va en cursiva/acento. */
    titleA: string;
    titleB: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scroll: string;
    location: string;
  };
  about: {
    eyebrow: string;
    title: string;
    body1: string;
    body2: string;
    stats: { value: string; label: string }[];
    imageAlt: string;
  };
  pillars: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { title: string; body: string }[];
  };
  brands: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  retail: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
    badge: string;
    imageAlt: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addressLabel: string;
    phoneLabel: string;
    whatsappLabel: string;
    hoursLabel: string;
    hoursValue: string;
    whatsappCta: string;
    mapsCta: string;
    emailLabel: string;
  };
  footer: {
    tagline: string;
    note: string;
    rights: string;
  };
};

export const alqmaCopy = alqmaContent as Record<Lang, AlqmaCopy>;
