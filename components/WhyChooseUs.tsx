"use client";

import { useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { useCarouselAutoplay } from "@/lib/useCarouselAutoplay";
import Reveal from "./Reveal";

/** Iconos de línea minimalistas (inline SVG) para cada ventaja. */
const icons = [
  // Calidad seleccionada — sello
  <path key="i" d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5L12 16l-5 2.6 1-5.5-4-3.9 5.5-.8L12 3z" />,
  // Asesoramiento — diálogo
  <path key="i" d="M4 5h16v11H8l-4 4V5z" />,
  // Estilo — capas
  <path key="i" d="M12 3l9 5-9 5-9-5 9-5zm0 9l9 5-9 5-9-5" />,
  // Interior y exterior — casa
  <path key="i" d="M4 11l8-7 8 7M6 10v9h12v-9" />,
  // Marcas de confianza — escudo
  <path key="i" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />,
];

/** Sección "Por qué elegirnos". */
export default function WhyChooseUs() {
  const { d } = useI18n();
  const items = d.why.items;
  const trackRef = useRef<HTMLDivElement>(null);
  useCarouselAutoplay(trackRef, { deps: [items.length] });

  return (
    <section className="bg-sand py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{d.why.eyebrow}</p>
            <h2 className="section-title text-balance">{d.why.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {d.why.subtitle}
            </p>
          </div>
        </Reveal>

        {/* Carrusel deslizable en móvil, cuadrícula en escritorio. Un único
            Reveal envuelve el bloque para que las tarjetas fuera de pantalla se
            vean al instante. */}
        <Reveal
          ref={trackRef}
          className="mt-16 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, i) => (
            <div
              key={item.title}
              className="w-[85%] shrink-0 snap-center sm:w-auto sm:shrink"
            >
              <div className="group h-full rounded-3xl border border-stone/70 bg-ivory p-8 transition-shadow duration-500 hover:shadow-soft">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal text-ivory transition-colors duration-500 group-hover:bg-terracotta">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    {icons[i % icons.length]}
                  </svg>
                </div>
                <h3 className="text-xl font-semibold tracking-tightest text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-graphite">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </Reveal>

        {/* Pista de deslizamiento (solo móvil) */}
        {d.why.items.length > 1 && (
          <p className="mt-3 text-center text-xs text-graphite/70 sm:hidden">
            ← {d.inspiration.swipeHint} →
          </p>
        )}
      </div>
    </section>
  );
}
