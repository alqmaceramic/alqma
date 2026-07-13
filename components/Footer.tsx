"use client";

import type { ReactNode } from "react";
import { navLinks, company } from "@/lib/content";
import { localize } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { blogMeta, pickLoc } from "@/lib/blog";

/** Iconos de redes (SVG inline) + enlaces desde lib/content. */
const SOCIALS: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "Instagram",
    href: company.socials.instagram,
    icon: (
      <path d="M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.86s0 3.6-.07 4.86c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.86.07s-3.6 0-4.86-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.86c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.15 0-3.5 0-4.74.07-.9.04-1.38.2-1.7.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.12.32-.28.8-.32 1.7C3.42 8.5 3.4 8.85 3.4 12s0 3.5.07 4.74c.04.9.2 1.38.32 1.7.17.43.37.74.69 1.06.32.32.63.52 1.06.69.32.12.8.28 1.7.32 1.24.07 1.59.07 4.74.07s3.5 0 4.74-.07c.9-.04 1.38-.2 1.7-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.12-.32.28-.8.32-1.7.07-1.24.07-1.59.07-4.74s0-3.5-.07-4.74c-.04-.9-.2-1.38-.32-1.7a2.85 2.85 0 0 0-.69-1.06 2.85 2.85 0 0 0-1.06-.69c-.32-.12-.8-.28-1.7-.32C15.5 4 15.15 4 12 4Zm0 3.06A4.94 4.94 0 1 1 7.06 12 4.94 4.94 0 0 1 12 7.06Zm0 1.8A3.14 3.14 0 1 0 15.14 12 3.14 3.14 0 0 0 12 8.86Zm5.13-3.2a1.15 1.15 0 1 1-1.15 1.15 1.15 1.15 0 0 1 1.15-1.15Z" />
    ),
  },
  {
    label: "Facebook",
    href: company.socials.facebook,
    icon: (
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.8-.1-1.6-.15-2.4-.14-2.38 0-4 1.45-4 4.12v2.3H7.9V13h2.4v8Z" />
    ),
  },
  {
    label: "TikTok",
    href: company.socials.tiktok,
    icon: (
      <path d="M16.6 5.8a4.3 4.3 0 0 1-2.6-.9v6.95a4.85 4.85 0 1 1-4.85-4.85c.2 0 .4 0 .6.04v2.4a2.45 2.45 0 1 0 1.7 2.33V2h2.2a4.3 4.3 0 0 0 2.95 3.5 4.3 4.3 0 0 0 .9.13Z" />
    ),
  },
].filter((s) => !!s.href);

/** Pie de página minimalista con marcas, navegación y datos de contacto. */
export default function Footer() {
  const { d, lang } = useI18n();
  const telHref = `tel:${company.phone.replace(/[^\d+]/g, "")}`;

  return (
    <footer className="border-t border-stone/70 bg-ivory">
      <div className="container-x py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {/* Marca / empresa */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Elhadiri Ceramic"
                className="h-9 w-9 rounded-full"
              />
              <p className="text-lg font-semibold tracking-tightest text-charcoal">
                {company.name}
              </p>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-graphite">
              {d.footer.tagline}
            </p>
            {/* Redes sociales */}
            <div className="mt-6 flex items-center gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-stone text-graphite transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                    {s.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Navegación */}
          <div>
            <h4 className="text-sm font-semibold text-charcoal">
              {d.footer.navHeading}
            </h4>
            <ul className="mt-4 space-y-3">
              {navLinks.map((link, i) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-graphite transition-colors hover:text-charcoal"
                  >
                    {d.navLabels[i]}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/blog"
                  className="text-sm text-graphite transition-colors hover:text-charcoal"
                >
                  {pickLoc(blogMeta.navLabel, lang)}
                </a>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-sm font-semibold text-charcoal">
              {d.footer.contactoHeading}
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-graphite">
              <li>
                <a
                  href={`mailto:${company.email}`}
                  className="transition-colors hover:text-charcoal"
                >
                  {company.email}
                </a>
              </li>
              <li>
                <a
                  href={telHref}
                  dir="ltr"
                  className="inline-block transition-colors [unicode-bidi:isolate] hover:text-charcoal"
                >
                  {company.phone}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${company.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-charcoal"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={company.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-charcoal"
                >
                  {localize(company.address, lang)}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-stone/70 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-graphite">
            © 2026 {company.name}. {d.footer.rights}
          </p>
          <div className="flex gap-6 text-xs text-graphite">
            <a href="#" className="transition-colors hover:text-charcoal">
              {d.footer.legal}
            </a>
            <a href="#" className="transition-colors hover:text-charcoal">
              {d.footer.privacy}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
