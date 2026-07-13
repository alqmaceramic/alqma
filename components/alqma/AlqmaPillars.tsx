"use client";

import Reveal from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { alqmaCopy } from "@/lib/alqma";

/**
 * Qué hacemos: lista editorial numerada (01–04) con separadores finos.
 * Cada fila ilumina su número en ember al pasar el ratón.
 */
export default function AlqmaPillars() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];

  return (
    <section id="que-hacemos" className="bg-soot py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow !text-ember">{t.pillars.eyebrow}</p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-2xl font-display text-4xl font-medium tracking-tight text-bone md:text-5xl">
              {t.pillars.title}
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-fog">{t.pillars.subtitle}</p>
          </div>
        </Reveal>

        <div className="mt-16">
          {t.pillars.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <div className="group grid gap-4 border-t border-seam py-9 last:border-b md:grid-cols-[110px_1fr_1.4fr] md:gap-10 md:py-11">
                <span
                  dir="ltr"
                  className="font-display text-xl text-fog/50 transition-colors duration-300 group-hover:text-ember md:text-2xl"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-2xl font-medium tracking-tight text-bone md:text-3xl">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-fog">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
