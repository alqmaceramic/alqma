"use client";

import { useI18n } from "@/lib/i18n";
import { alqma, alqmaCopy } from "@/lib/alqma";

/** Pie de página: wordmark, redes y nota sobre la división comercial. */
export default function AlqmaFooter() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];
  const year = new Date().getFullYear();

  const socials = [
    { label: "Facebook", href: alqma.socials.facebook },
    { label: "Instagram", href: alqma.socials.instagram },
    { label: "TikTok", href: alqma.socials.tiktok },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-seam bg-night py-14">
      <div className="container-x">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            {/* dir="ltr": logotipo latino — mismo orden en árabe (RTL). */}
            <p dir="ltr" className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-medium tracking-tight text-bone">
                New Alqma
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-ember">
                Ceramic
              </span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-fog">{t.footer.tagline}</p>
          </div>

          <nav aria-label="Redes sociales" className="flex gap-7">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-fog transition-colors duration-300 hover:text-ember"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-seam/70 pt-6 text-xs text-fog/70 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {alqma.name} · {t.footer.rights}
          </p>
          <p>
            {t.footer.note}{" "}
            <a
              href={alqma.retail.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fog underline decoration-seam underline-offset-4 transition-colors duration-300 hover:text-ember"
              dir="ltr"
            >
              elhadiriceramic.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
