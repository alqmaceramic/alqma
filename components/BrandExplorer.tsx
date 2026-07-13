"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  productsByBrandSlug,
  collectionsByBrandSlug,
  sizesByBrandSlug,
  finishesByBrandSlug,
  siteBrandBySlug,
  localize,
  type CatalogProduct,
} from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import CollectionCard from "./CollectionCard";
import ProductModal from "./ProductModal";

const ALL = "Todas";

/**
 * Página de marca (fuente de verdad = carpetas).
 * Cabecera + recuento + filtros (colección, tamaño, acabado) + cuadrícula + CTA.
 */
export default function BrandExplorer({ brandSlug }: { brandSlug: string }) {
  const { d, pFin, lang } = useI18n();

  const all = useMemo(() => productsByBrandSlug(brandSlug), [brandSlug]);
  const collections = useMemo(
    () => collectionsByBrandSlug(brandSlug),
    [brandSlug],
  );
  const sizes = useMemo(() => sizesByBrandSlug(brandSlug), [brandSlug]);
  const finishes = useMemo(() => finishesByBrandSlug(brandSlug), [brandSlug]);

  const [collection, setCollection] = useState<string>(ALL);
  const [size, setSize] = useState<string>(ALL);
  const [finish, setFinish] = useState<string>(ALL);
  const [selected, setSelected] = useState<CatalogProduct | null>(null);

  const filtered = useMemo(
    () =>
      all.filter(
        (p) =>
          (collection === ALL || p.collection === collection) &&
          (size === ALL || p.size === size) &&
          (finish === ALL || p.finish === finish),
      ),
    [all, collection, size, finish],
  );

  // Nombre/categoría desde las carpetas (productos o ficha de marca).
  const siteBrand = siteBrandBySlug(brandSlug);
  const brandName = all[0]?.brand ?? siteBrand?.name ?? brandSlug;
  const category =
    localize(siteBrand?.category ?? null, lang) || all[0]?.category || "";

  return (
    <>
      {/* ── Cabecera de marca ─────────────────────────────────────────────── */}
      <section className="bg-sand pt-28 pb-14 md:pt-32 md:pb-16">
        <div className="container-x">
          <a
            href="/"
            className="text-sm font-medium text-graphite transition-colors hover:text-charcoal"
          >
            ← {d.brandPage.backHome}
          </a>
          <p className="eyebrow mt-8 mb-3">{d.brandPage.eyebrow}</p>
          <h1 className="font-display text-4xl font-medium tracking-tight text-charcoal sm:text-5xl md:text-6xl">
            {brandName}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-graphite">
            {d.brandPage.subtitle}
          </p>
          <p className="mt-6 text-sm font-medium uppercase tracking-[0.16em] text-terracotta">
            {category} ·{" "}
            <span className="text-graphite">
              {all.length} {d.brandPage.products}
            </span>
          </p>
        </div>
      </section>

      {/* ── Filtros + cuadrícula ──────────────────────────────────────────── */}
      <section className="bg-ivory py-14 md:py-16">
        <div className="container-x">
          <div className="space-y-5">
            <Chips
              label={d.gallery.filterColeccion}
              options={[ALL, ...collections]}
              value={collection}
              onChange={setCollection}
              display={(v) => (v === ALL ? d.gallery.todas : v)}
            />
            <Chips
              label={d.gallery.filterTamano}
              options={[ALL, ...sizes]}
              value={size}
              onChange={setSize}
              display={(v) => (v === ALL ? d.gallery.todos : v)}
            />
            <Chips
              label={d.gallery.filterAcabado}
              options={[ALL, ...finishes]}
              value={finish}
              onChange={setFinish}
              display={(v) => (v === ALL ? d.gallery.todos : pFin(v))}
            />
          </div>

          <p className="mt-8 text-sm text-graphite">
            {filtered.length} {d.brandPage.products}
          </p>

          <motion.div
            layout
            className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((product) => (
                <CollectionCard
                  key={product.id}
                  product={product}
                  onSelect={setSelected}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ── CTA de contacto ───────────────────────────────────────────────── */}
      <section className="bg-charcoal py-20 text-ivory md:py-24">
        <div className="container-x text-center">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            {d.contact.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/70">
            {d.contact.subtitle}
          </p>
          <a
            href="/#contacto"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-ivory px-7 py-3 text-sm font-medium text-charcoal transition-all duration-300 ease-apple hover:bg-terracotta hover:text-ivory"
          >
            {d.cta.solicitarInfo}
          </a>
        </div>
      </section>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </>
  );
}

/** Fila de filtros tipo "chips" con scroll horizontal en móvil. */
function Chips({
  label,
  options,
  value,
  onChange,
  display = (v) => v,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  display?: (value: string) => string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <span className="w-24 shrink-0 text-xs font-medium uppercase tracking-[0.16em] text-graphite">
        {label}
      </span>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              onClick={() => onChange(option)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
                active
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-stone bg-transparent text-graphite hover:border-charcoal hover:text-charcoal"
              }`}
            >
              {display(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
