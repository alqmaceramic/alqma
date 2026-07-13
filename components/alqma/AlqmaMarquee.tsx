"use client";

import { siteBrands } from "@/data/catalog";

/**
 * Franja marquee de marcas en serif grande — versión "dark luxe".
 * Misma técnica que BrandShowcase (dos grupos idénticos, -50%), con la lista
 * repetida para llenar pantallas anchas. LTR fijo: los nombres son latinos y
 * la animación trabaja en coordenadas X físicas.
 */
const REPEAT = 4;

export default function AlqmaMarquee() {
  const brands = siteBrands.filter((b) => b.active);
  if (brands.length === 0) return null;

  const filled = Array.from({ length: REPEAT }, (_, r) => r).flatMap((r) =>
    brands.map((brand) => ({ brand, r })),
  );

  return (
    <section aria-label="Marcas" className="border-y border-seam bg-night py-10">
      <div
        dir="ltr"
        className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        <div className="flex w-max motion-safe:animate-[marquee_70s_linear_infinite_alternate]">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-10 pe-10"
            >
              {filled.map(({ brand, r }) => (
                <span key={`${copy}-${r}-${brand.slug}`} className="flex items-center gap-10">
                  <span className="whitespace-nowrap font-display text-3xl font-medium tracking-tight text-bone/30 transition-colors duration-300 hover:text-ember md:text-4xl">
                    {brand.name}
                  </span>
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ember/50" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
