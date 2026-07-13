"use client";

import Reveal from "@/components/Reveal";
import { localize } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { alqma, alqmaCopy } from "@/lib/alqma";

/**
 * Contacto: titular grande + rejilla de datos (dirección, teléfono, WhatsApp,
 * horario, email) y doble CTA (WhatsApp / Google Maps).
 */
export default function AlqmaContact() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];

  const facts: { label: string; value: string; href?: string; ltr?: boolean }[] = [
    { label: t.contact.addressLabel, value: localize(alqma.address, lang), href: alqma.maps },
    { label: t.contact.phoneLabel, value: alqma.phone, href: `tel:+${alqma.whatsapp}`, ltr: true },
    {
      label: t.contact.whatsappLabel,
      value: alqma.phone,
      href: `https://wa.me/${alqma.whatsapp}`,
      ltr: true,
    },
    { label: t.contact.emailLabel, value: alqma.email, href: `mailto:${alqma.email}`, ltr: true },
    { label: t.contact.hoursLabel, value: t.contact.hoursValue },
  ];

  return (
    <section id="contacto" className="border-t border-seam bg-soot py-24 md:py-32">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow !text-ember">{t.contact.eyebrow}</p>
              <h2 className="mt-5 font-display text-5xl font-medium tracking-tight text-bone md:text-6xl">
                {t.contact.title}
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-fog md:text-lg">
                {t.contact.subtitle}
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href={`https://wa.me/${alqma.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full bg-ember px-8 py-3.5 text-sm font-semibold text-night transition-all duration-300 ease-apple hover:bg-bone active:scale-[0.97]"
                >
                  {t.contact.whatsappCta}
                </a>
                <a
                  href={alqma.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-seam px-8 py-3.5 text-sm font-medium text-bone transition-all duration-300 ease-apple hover:border-ember hover:text-ember active:scale-[0.97]"
                >
                  {t.contact.mapsCta}
                </a>
              </div>
            </Reveal>
          </div>

          {/* Datos de contacto */}
          <Reveal delay={0.1}>
            <dl>
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[120px_1fr] items-baseline gap-6 border-b border-seam py-5 first:border-t md:grid-cols-[150px_1fr]"
                >
                  <dt className="text-xs uppercase tracking-[0.18em] text-fog/70">{fact.label}</dt>
                  {/* La alineación la marca la página (start); el dir="ltr" va en el
                      elemento EN LÍNEA para que teléfonos/emails se lean bien en
                      árabe sin descolgarse del resto de la columna. */}
                  <dd className="text-start">
                    {fact.href ? (
                      <a
                        href={fact.href}
                        dir={fact.ltr ? "ltr" : undefined}
                        target={fact.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="text-base text-bone transition-colors duration-300 hover:text-ember"
                      >
                        {fact.value}
                      </a>
                    ) : (
                      <span dir={fact.ltr ? "ltr" : undefined} className="text-base text-bone">
                        {fact.value}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
