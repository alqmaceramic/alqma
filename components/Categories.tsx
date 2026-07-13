"use client";

import { useRef } from "react";
import { siteCategories, localize } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { useCarouselAutoplay } from "@/lib/useCarouselAutoplay";
import CategoryCard from "./CategoryCard";
import Reveal from "./Reveal";

/**
 * Sección "Categorías" (basada en carpetas: /public/catalog/categories/{Categoría}/).
 * El nombre de la carpeta es el título; info.json aporta la descripción
 * (con traducciones) y la imagen es la portada de la carpeta.
 */
export default function Categories() {
  const { d, lang, pCat } = useI18n();
  const cats = siteCategories.filter((cat) => cat.active);
  const trackRef = useRef<HTMLDivElement>(null);
  useCarouselAutoplay(trackRef, { deps: [cats.length] });

  return (
    <section id="categorias" className="bg-sand py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow mb-4">{d.categoriesSection.eyebrow}</p>
              <h2 className="section-title text-balance">
                {d.categoriesSection.title}
              </h2>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-graphite">
              {d.categoriesSection.subtitle}
            </p>
          </div>
        </Reveal>

        {/* Carrusel deslizable en móvil, cuadrícula en escritorio. Un único Reveal
            envuelve el bloque para que las tarjetas fuera de pantalla se vean al instante. */}
        <Reveal
          ref={trackRef}
          className="mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] md:grid md:snap-none md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
        >
          {cats.map((cat) => (
            <div
              key={cat.slug}
              className="w-[85%] shrink-0 snap-center sm:w-[60%] md:w-auto md:shrink"
            >
              <CategoryCard
                href={`/galeria?categoria=${encodeURIComponent(cat.title)}`}
                category={{
                  title: cat.titleLocalized
                    ? localize(cat.titleLocalized, lang)
                    : pCat(cat.title),
                  description: localize(cat.description, lang),
                  image: cat.image ?? "",
                }}
              />
            </div>
          ))}
        </Reveal>

        {cats.length > 1 && (
          <p className="mt-3 text-center text-xs text-graphite/70 md:hidden">
            ← {d.inspiration.swipeHint} →
          </p>
        )}
      </div>
    </section>
  );
}
