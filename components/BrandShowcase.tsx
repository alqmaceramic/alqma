"use client";

import { siteBrands } from "@/data/catalog";

/**
 * Franja "marcas" tipo logo-strip con desplazamiento continuo (marquee).
 * Basada en carpetas: muestra los nombres de las carpetas de marca
 * (/public/catalog/brands o /types). Renombra una carpeta → cambia aquí.
 *
 * Se duplica la lista para crear el bucle continuo en CSS.
 */
/**
 * Veces que se repite la lista de marcas DENTRO de cada grupo. Con pocas marcas
 * un grupo es más estrecho que las pantallas anchas y la franja se "vacía" antes
 * de que el segundo grupo la alcance; repetirla varias veces llena cualquier
 * proporción de pantalla. El bucle sigue siendo perfecto porque los dos grupos
 * son idénticos (al desplazar -50% el segundo cae justo donde empezaba el primero).
 */
const REPEAT = 5;

export default function BrandShowcase() {
  const brands = siteBrands.filter((b) => b.active);
  if (brands.length === 0) return null;

  // Lista repetida que llena un grupo (REPEAT × marcas).
  const filled = Array.from({ length: REPEAT }, (_, r) => ({ r, brands })).flatMap(
    ({ r }) => brands.map((brand) => ({ brand, r })),
  );

  return (
    <section
      aria-label="Marcas colaboradoras"
      className="w-full overflow-hidden border-y border-stone/60 bg-ivory py-10"
    >
      {/* dir="ltr": la animación desplaza en coordenadas X físicas; en RTL la
          cinta quedaba anclada a la derecha y se "vaciaba". Los nombres son
          marcas latinas, así que fijar LTR aquí es correcto en árabe. */}
      <div
        dir="ltr"
        className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        {/* "Rebote": en vez de saltar al inicio (lo que provocaba un parpadeo
            vacío al reiniciar), la cinta invierte el sentido suavemente en cada
            extremo (animation-direction: alternate). Nunca queda hueco vacío. La
            lista se repite (REPEAT) para que la franja esté siempre llena. */}
        <div className="flex w-max animate-[marquee_60s_linear_infinite_alternate] hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center gap-14 pr-14"
            >
              {filled.map(({ brand, r }) => (
                <span
                  key={`${copy}-${r}-${brand.slug}`}
                  className="whitespace-nowrap text-lg font-semibold tracking-tightest text-graphite/70 transition-colors duration-300 hover:text-charcoal"
                >
                  {brand.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
