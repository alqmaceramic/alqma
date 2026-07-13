"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  roomPhotos,
  roomFacets,
  roomCategories,
  activeFilterKeys,
  productById,
  localize,
  roomImageStyle,
  roomHasTour,
  type RoomPhoto,
  type UsedTile,
} from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { useCarouselAutoplay } from "@/lib/useCarouselAutoplay";
import Reveal from "./Reveal";
import RoomModal from "./RoomModal";

const ALL = "Todas";

/**
 * Sección "Ambientes" (inspiración). Fuente de verdad: /public/catalog/room-photos.
 * Muestra fotos de ambiente con los azulejos usados, enlazando al catálogo.
 * NO forma parte del catálogo de productos.
 */
export default function Inspiration({ hideHeading = false }: { hideHeading?: boolean } = {}) {
  const { d, pCat } = useI18n();
  const facets = useMemo(roomFacets, []);
  const cats = useMemo(roomCategories, []);

  const [category, setCategory] = useState<string>(ALL);
  const [product, setProduct] = useState<string>(ALL);
  const [activeRoom, setActiveRoom] = useState<RoomPhoto | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // Enlace profundo desde la sección "Categorías" (?categoria=Baños) → pre-filtra
  // la galería a esa categoría al abrir la página.
  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get("categoria");
    if (cat) setCategory(cat);
  }, []);

  const matchedOf = (t: UsedTile) =>
    t.matchedProductId ? productById(t.matchedProductId) : undefined;

  const filtered = useMemo(
    () =>
      roomPhotos.filter((room) => {
        const okCategory =
          category === ALL || room.categories.includes(category);
        const okProduct =
          product === ALL || room.usedTiles.some((t) => t.product === product);
        return okCategory && okProduct;
      }),
    [category, product],
  );

  // Autoplay del carrusel (móvil). Se pausa si hay un ambiente abierto.
  useCarouselAutoplay(trackRef, {
    enabled: !activeRoom,
    deps: [filtered.length, activeRoom],
  });

  if (roomPhotos.length === 0) return null;

  return (
    <section id="galeria" className="scroll-mt-24 bg-sand pt-10 pb-24 md:pt-12 md:pb-32">
      <div className="container-x">
        {!hideHeading && (
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow mb-4">{d.inspiration.eyebrow}</p>
              <h2 className="section-title text-balance">
                {d.inspiration.title}
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-graphite">
                {d.inspiration.subtitle}
              </p>
            </div>
          </Reveal>
        )}

        {/* Filtros de ambientes (plegables en móvil) */}
        <Reveal delay={0.05}>
          <div className="mt-10">
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-stone px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:border-charcoal md:hidden"
            >
              {d.gallery.filters}
              <span className="text-xs">{filtersOpen ? "▲" : "▼"}</span>
            </button>
            <div className={`${filtersOpen ? "block" : "hidden"} space-y-4 md:block`}>
              {activeFilterKeys("gallery").map((key) => {
                if (key === "category") {
                  // Incluye la categoría activa aunque ningún ambiente la tenga
                  // todavía (p. ej. al llegar con ?categoria=…), para que el
                  // filtro elegido se vea seleccionado.
                  const catOptions =
                    category !== ALL && !cats.includes(category)
                      ? [ALL, ...cats, category]
                      : [ALL, ...cats];
                  return catOptions.length > 1 ? (
                    <Chips
                      key="category"
                      label={d.gallery.filterCategoria}
                      options={catOptions}
                      value={category}
                      onChange={setCategory}
                      display={(v) => (v === ALL ? d.gallery.todas : pCat(v))}
                    />
                  ) : null;
                }
                if (key === "product") {
                  return (
                    <Chips
                      key="product"
                      label={d.inspiration.filterProduct}
                      options={[ALL, ...facets.products]}
                      value={product}
                      onChange={setProduct}
                      display={(v) => (v === ALL ? d.gallery.todos : v)}
                    />
                  );
                }
                return null;
              })}
            </div>
          </div>
        </Reveal>

        {/* Ambientes: carrusel deslizable nativo en móvil, cuadrícula en escritorio.
            Un único Reveal envuelve el bloque (no por tarjeta) para que las
            tarjetas fuera de pantalla del carrusel sean visibles al instante. */}
        <Reveal
          ref={trackRef}
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] md:grid md:snap-none md:grid-cols-2 md:gap-8 md:overflow-visible md:pb-0 md:[grid-auto-rows:1fr] [&::-webkit-scrollbar]:hidden"
        >
          {filtered.map((room) => (
            <div
              key={room.id}
              className="w-[85%] shrink-0 snap-center sm:w-[60%] md:w-auto md:shrink"
            >
              <RoomCard room={room} onOpen={setActiveRoom} matchedOf={matchedOf} />
            </div>
          ))}
        </Reveal>

        {/* Pista de deslizamiento (solo móvil, si hay varios) */}
        {filtered.length > 1 && (
          <p className="mt-3 text-center text-xs text-graphite/70 md:hidden">
            ← {d.inspiration.swipeHint} →
          </p>
        )}

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-graphite">
            {d.gallery.noResults}
          </p>
        )}
      </div>

      <RoomModal room={activeRoom} onClose={() => setActiveRoom(null)} />
    </section>
  );
}

function RoomCard({
  room,
  onOpen,
  matchedOf,
}: {
  room: RoomPhoto;
  onOpen: (room: RoomPhoto) => void;
  matchedOf: (t: UsedTile) => ReturnType<typeof productById>;
}) {
  const { d, lang, pCat } = useI18n();
  const [cover] = room.images;
  const title = localize(room.title, lang);
  const description = localize(room.description, lang);

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-stone/70 bg-ivory shadow-soft">
      {/* Botón "3D" (si el ambiente tiene tour). Va SOBRE la imagen, como enlace
          independiente para no abrir el modal al pulsarlo. */}
      {roomHasTour(room) && (
        <a
          href={`/3d/${room.slug}`}
          onClick={(e) => e.stopPropagation()}
          aria-label={`3D tour: ${title}`}
          title="View 3D tour"
          className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-charcoal/80 px-3 py-1.5 text-xs font-semibold text-ivory backdrop-blur transition-colors hover:bg-charcoal"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 2 3 7v10l9 5 9-5V7z" />
            <path d="M3 7l9 5 9-5M12 12v10" />
          </svg>
          3D
        </a>
      )}

      {/* Imagen principal — clic para ver los materiales del ambiente */}
      <button
        type="button"
        onClick={() => onOpen(room)}
        aria-label={`${d.inspiration.viewMaterials}: ${title}`}
        className="group relative block aspect-[4/3] w-full overflow-hidden bg-stone"
      >
        {cover && (
          <motion.div
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={encodeURI(cover)}
              alt={title}
              loading="eager"
              style={roomImageStyle(room, cover)}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
      </button>

      <div className="flex flex-1 flex-col p-7">
        {room.categories.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {room.categories.map((c) => (
              <span
                key={c}
                className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-graphite"
              >
                {pCat(c)}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-xl font-semibold tracking-tightest text-charcoal">
          {title}
        </h3>
        {description && (
          <p className="mt-2 text-[15px] leading-relaxed text-graphite">
            {description}
          </p>
        )}

        {/* Bloque inferior: azulejos utilizados (escritorio) + botón "ver
            materiales". mt-auto lo fija al fondo para que las tarjetas queden
            alineadas y el botón siempre esté abajo. */}
        <div className="mt-auto">
          {/* Azulejos utilizados — ocultos en móvil (se ven en el detalle). */}
          <div className="hidden border-t border-stone/60 pt-5 md:block">
            {room.usedTiles.length === 0 ? (
              <p className="text-sm text-graphite/80">
                {d.inspiration.notSpecified}
              </p>
            ) : (
              <>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-graphite">
                  {d.inspiration.usedTilesTitle}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {room.usedTiles.map((t, idx) => {
                    const matched = matchedOf(t);
                    const label = `${t.product} ${t.size} — ${t.brand}`;
                    return (
                      <li key={`${t.productSlug}-${t.size}-${idx}`}>
                        {matched ? (
                          <button
                            onClick={() => onOpen(room)}
                            className="rounded-full border border-stone bg-transparent px-3.5 py-1.5 text-sm font-medium text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-ivory"
                            title={`${d.inspiration.usedTile}: ${label}`}
                          >
                            {label} →
                          </button>
                        ) : (
                          <span className="rounded-full border border-stone/70 px-3.5 py-1.5 text-sm text-graphite">
                            {label}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>

          {/* Botón siempre visible al fondo de la tarjeta. */}
          <button
            type="button"
            onClick={() => onOpen(room)}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-charcoal bg-charcoal px-4 py-2.5 text-sm font-medium text-ivory transition-colors duration-300 hover:bg-transparent hover:text-charcoal"
          >
            {d.inspiration.viewMaterials} →
          </button>
        </div>
      </div>
    </article>
  );
}

/** Fila de filtros tipo "chips". */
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
      <span className="w-28 shrink-0 text-xs font-medium uppercase tracking-[0.16em] text-graphite">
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
