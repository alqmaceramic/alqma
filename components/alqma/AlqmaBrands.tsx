"use client";

import Reveal from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { alqmaCopy } from "@/lib/alqma";
import { siteBrands } from "@/data/catalog";

/**
 * Porfolio de marcas: rejilla tipográfica sobria (sin logos — los nombres en
 * serif ya hacen de identidad). Las marcas salen del manifiesto generado.
 */
export default function AlqmaBrands() {
  const { lang } = useI18n();
  const t = alqmaCopy[lang];
  const brands = siteBrands.filter((b) => b.active);

  return (
    <section id="marcas" className="bg-night py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow !text-ember">{t.brands.eyebrow}</p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-2xl font-display text-4xl font-medium tracking-tight text-bone md:text-5xl">
              {t.brands.title}
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-fog">{t.brands.subtitle}</p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 border-s border-t border-seam md:grid-cols-3" dir="ltr">
          {brands.map((brand, i) => (
            <Reveal key={brand.slug} delay={(i % 3) * 0.06}>
              <div className="group flex min-h-[120px] items-center justify-center border-b border-e border-seam px-6 py-10 transition-colors duration-500 hover:bg-soot md:min-h-[150px]">
                <span className="text-center font-display text-xl font-medium tracking-tight text-bone/60 transition-colors duration-500 group-hover:text-bone md:text-2xl">
                  {brand.name}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
