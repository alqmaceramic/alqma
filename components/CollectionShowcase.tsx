"use client";

import { motion } from "framer-motion";
import { collections } from "@/lib/content";
import Reveal from "./Reveal";

/**
 * Escaparate de colecciones — cuadrícula tipo "showroom" con tarjetas grandes.
 * Funciona como el ProductGrid reutilizable del proyecto.
 * TODO: sustituir las imágenes en lib/content.ts por renders/fotos reales de cada colección.
 */
export default function CollectionShowcase() {
  return (
    <section id="colecciones" className="bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">Colecciones destacadas</p>
            <h2 className="section-title text-balance">
              Superficies que definen el espacio
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              Una selección de acabados que combinan materia, textura y luz para
              proyectos con carácter.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection, i) => (
            <Reveal key={collection.name} delay={(i % 3) * 0.08}>
              <motion.article
                whileHover="hover"
                className="group relative overflow-hidden rounded-3xl bg-stone shadow-soft"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <motion.img
                    src={collection.image}
                    alt={collection.name}
                    loading="lazy"
                    variants={{ hover: { scale: 1.07 } }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/10 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-ivory/70">
                      {collection.finish}
                    </p>
                    <h3 className="mt-1.5 text-2xl font-semibold tracking-tightest text-ivory">
                      {collection.name}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivory/40 text-ivory transition-all duration-400 group-hover:border-ivory group-hover:bg-ivory group-hover:text-charcoal">
                    →
                  </span>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
