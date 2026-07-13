"use client";

import { motion } from "framer-motion";
import {
  siteBrands,
  productsByBrandSlug,
  localize,
  type SiteBrand,
} from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import Reveal from "./Reveal";

/**
 * Sección "Marcas" (basada en carpetas: /public/catalog/brands/{Marca}/).
 * El nombre de la carpeta es el nombre de la marca; info.json aporta
 * categoría/descripción (con traducciones) y el visual es la imagen de la carpeta.
 *
 * Botón:
 *  - status "pending"  → Solicitar información (contacto)
 *  - url definida      → enlaza a esa URL (p. ej. página de catálogo)
 *  - tiene productos   → filtra la galería por esa marca
 *  - en otro caso      → Solicitar información (contacto)
 */
export default function FeaturedBrands() {
  const { d, lang } = useI18n();

  const showProducts = (brand: SiteBrand) => {
    window.dispatchEvent(new CustomEvent("filter-brand", { detail: brand.name }));
    document.getElementById("galeria")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="marcas" className="scroll-mt-24 bg-sand py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{d.brandsSection.eyebrow}</p>
            <h2 className="section-title text-balance">
              {d.brandsSection.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {d.brandsSection.subtitle}
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {siteBrands.map((brand, i) => {
            const pending = brand.status === "pending";
            const hasCatalog = productsByBrandSlug(brand.slug).length > 0;
            return (
              <Reveal key={brand.slug} delay={(i % 3) * 0.08}>
                <motion.article
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-stone/70 bg-ivory transition-shadow duration-500 hover:shadow-card"
                >
                  {/* Visual de marca (imagen de la carpeta) */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone">
                    {brand.image && (
                      <motion.img
                        src={encodeURI(brand.image)}
                        alt={`Visual de la marca ${brand.name}`}
                        loading="lazy"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/30 to-transparent" />
                    {pending && (
                      <span className="absolute left-4 top-4 rounded-full bg-terracotta/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ivory">
                        {d.brandsSection.webPendiente}
                      </span>
                    )}
                    {/* Nombre de la marca (= nombre de la carpeta) */}
                    <span className="absolute bottom-4 left-5 text-xl font-semibold tracking-tightest text-ivory drop-shadow">
                      {brand.name}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-7">
                    <p className="eyebrow mb-2">{localize(brand.category, lang)}</p>
                    <p className="text-[15px] leading-relaxed text-graphite">
                      {localize(brand.description, lang)}
                    </p>

                    <div className="mt-7 pt-1">
                      {pending ? (
                        <a href="#contacto" className="btn-ghost w-full">
                          {d.cta.solicitarInfo}
                        </a>
                      ) : brand.url ? (
                        <a href={brand.url} className="btn-ghost w-full">
                          {d.cta.verProductos}
                        </a>
                      ) : hasCatalog ? (
                        <button
                          onClick={() => showProducts(brand)}
                          className="btn-ghost w-full"
                        >
                          {d.cta.verProductos}
                        </button>
                      ) : (
                        <a href="#contacto" className="btn-ghost w-full">
                          {d.cta.solicitarInfo}
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
