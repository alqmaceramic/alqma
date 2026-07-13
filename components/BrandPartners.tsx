import { brands } from "@/lib/content";
import BrandCard from "./BrandCard";
import Reveal from "./Reveal";

/** Sección "Marcas con las que trabajamos". */
export default function BrandPartners() {
  return (
    <section id="marcas" className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">Partners de confianza</p>
            <h2 className="section-title text-balance">
              Marcas con las que trabajamos
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              Seleccionamos cuidadosamente a nuestros fabricantes para garantizar
              diseño, calidad y fiabilidad en cada proyecto.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {brands.map((brand, i) => (
            <Reveal key={brand.name} delay={i * 0.1}>
              <BrandCard brand={brand} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
