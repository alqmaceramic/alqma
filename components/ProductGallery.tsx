"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  catalogProducts,
  activeCatalogTypes,
  activeFilterKeys,
  hiddenFinishes,
  finishOrderIndex,
  matchesSearch,
  productById,
  type CatalogProduct,
} from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { useCarouselAutoplay } from "@/lib/useCarouselAutoplay";
import CollectionCard from "./CollectionCard";
import ProductModal from "./ProductModal";
import Reveal from "./Reveal";

const ALL = "Todas";

const uniq = (a: string[]) => Array.from(new Set(a.filter(Boolean)));
const sizeSort = (a: string, b: string) => {
  const p = (s: string) => s.split("x").map((n) => parseFloat(n) || 0);
  const [aw, ah] = p(a);
  const [bw, bh] = p(b);
  return aw - bw || ah - bh;
};

/**
 * Catálogo filtrable. El primer filtro es el TIPO de producto (Cerámica,
 * Grifería, Muebles de baño…), tomado de las carpetas de /active-products.
 * Muestra SIEMPRE un solo tipo a la vez (sin opción "todas") para no mezclarlos.
 * Los sub-filtros (colección, acabado, tamaño) se adaptan al tipo elegido.
 */
export default function ProductGallery() {
  const { d, pFin, pType } = useI18n();

  const types = useMemo(activeCatalogTypes, []); // tipos activos con productos, en orden
  const [type, setType] = useState<string>(types[0] ?? "");
  const [collection, setCollection] = useState<string>(ALL);
  const [finish, setFinish] = useState<string>(ALL);
  const [size, setSize] = useState<string>(ALL);
  const [query, setQuery] = useState<string>("");
  const [selected, setSelected] = useState<CatalogProduct | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Enlace profundo desde un ambiente:
  //  ?focus=<id>  → busca y centra un producto · ?ids=a,b,c → muestra solo esos.
  const [pinnedIds, setPinnedIds] = useState<string[] | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const resetSubfilters = () => {
    setCollection(ALL);
    setFinish(ALL);
    setSize(ALL);
    setQuery("");
  };
  const changeType = (t: string) => {
    setType(t);
    resetSubfilters();
  };

  // Productos del tipo seleccionado + opciones de sub-filtros derivadas de él.
  const typeProducts = useMemo(
    () => catalogProducts.filter((p) => p.brand === type),
    [type],
  );
  const collections = useMemo(
    () => uniq(typeProducts.map((p) => p.collection)).sort((a, b) => a.localeCompare(b)),
    [typeProducts],
  );
  const finishes = useMemo(() => {
    const hidden = hiddenFinishes();
    const idx = finishOrderIndex();
    return uniq(typeProducts.map((p) => p.finish))
      .filter((f) => !hidden.has(f))
      .sort((a, b) => (idx.get(a) ?? 999) - (idx.get(b) ?? 999));
  }, [typeProducts]);
  const sizes = useMemo(
    () => uniq(typeProducts.map((p) => p.size)).sort(sizeSort),
    [typeProducts],
  );

  // Preselección desde la sección Ambientes (clic en azulejo usado).
  useEffect(() => {
    const focus = (e: Event) => {
      const det = (e as CustomEvent<{ brand?: string; title?: string }>).detail;
      if (!det) return;
      if (det.brand && types.includes(det.brand)) changeType(det.brand);
      if (det.title) setQuery(det.title);
    };
    window.addEventListener("catalog-focus", focus as EventListener);
    window.addEventListener("filter-brand", focus as EventListener);
    return () => {
      window.removeEventListener("catalog-focus", focus as EventListener);
      window.removeEventListener("filter-brand", focus as EventListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Enlace profundo desde un ambiente (?focus=id | ?ids=a,b,c).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ids = params.get("ids");
    const focus = params.get("focus");
    if (ids) {
      const list = ids.split(",").map((s) => s.trim()).filter(Boolean);
      if (list.length) setPinnedIds(list);
    } else if (focus) {
      const prod = productById(focus);
      if (prod) {
        changeType(prod.brand); // asegura que su tipo esté seleccionado
        setFocusId(prod.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Centra y resalta el producto enfocado cuando ya está renderizado.
  useEffect(() => {
    if (!focusId) return;
    const scroll = window.setTimeout(() => {
      document.getElementById(`prod-${focusId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }, 350);
    const unhighlight = window.setTimeout(() => setFocusId(null), 3600);
    return () => {
      window.clearTimeout(scroll);
      window.clearTimeout(unhighlight);
    };
  }, [focusId]);

  const clearPinned = () => {
    setPinnedIds(null);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const pinnedSet = useMemo(
    () => (pinnedIds ? new Set(pinnedIds) : null),
    [pinnedIds],
  );

  const filtered = useMemo(() => {
    // Modo "materiales del ambiente": solo los productos fijados (cualquier tipo).
    if (pinnedSet) return catalogProducts.filter((p) => pinnedSet.has(p.id));
    return typeProducts.filter(
      (p) =>
        (collection === ALL || p.collection === collection) &&
        (finish === ALL || p.finish === finish) &&
        (size === ALL || p.size === size) &&
        matchesSearch(p, query),
    );
  }, [pinnedSet, typeProducts, collection, finish, size, query]);

  // Autoplay del carrusel (móvil). Pausado al enfocar un producto o con la
  // ficha abierta, para no pelear con el centrado ni el modal.
  useCarouselAutoplay(trackRef, {
    enabled: !focusId && !selected,
    deps: [filtered.length, pinnedIds],
  });

  return (
    <section id="galeria" className="scroll-mt-24 bg-ivory py-24 md:py-32">
      <div className="container-x">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-4">{d.gallery.eyebrow}</p>
            <h2 className="section-title text-balance">{d.gallery.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite">
              {d.gallery.subtitle}
            </p>
          </div>
        </Reveal>

        {/* ── Materiales de un ambiente (modo fijado) ─────────────────────── */}
        {pinnedSet && (
          <Reveal delay={0.05}>
            <div className="mt-12 flex flex-col items-center gap-2 rounded-3xl border border-stone bg-sand/40 px-6 py-7 text-center">
              <p className="eyebrow">{d.gallery.selectionTitle}</p>
              <p className="text-sm text-graphite">{d.gallery.selectionHint}</p>
              <button onClick={clearPinned} className="btn-ghost mt-2">
                {d.gallery.viewAll}
              </button>
            </div>
          </Reveal>
        )}

        {/* ── Búsqueda + filtros ──────────────────────────────────────────── */}
        {!pinnedSet && (
        <Reveal delay={0.05}>
          <div className="mt-14 space-y-5">
            <div className="mx-auto max-w-md">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={d.gallery.searchPlaceholder}
                aria-label={d.gallery.searchPlaceholder}
                className="w-full rounded-full border border-stone bg-ivory px-5 py-3 text-center text-sm text-charcoal placeholder:text-graphite/60 transition-colors duration-300 focus:border-charcoal focus:outline-none focus:ring-2 focus:ring-charcoal/10"
              />
            </div>

            {/* Botón de filtros (solo móvil) */}
            <div className="flex justify-center md:hidden">
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                className="inline-flex items-center gap-2 rounded-full border border-stone px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
              >
                {d.gallery.filters}
                <span className="text-xs">{filtersOpen ? "▲" : "▼"}</span>
              </button>
            </div>

            {/* Filtros plegables en móvil (siempre visibles en escritorio) */}
            <div className={`${filtersOpen ? "block" : "hidden"} space-y-5 md:block`}>
              {activeFilterKeys("catalogue").map((key) => {
                if (key === "type") {
                  // El TIPO siempre tiene un valor (sin "todas").
                  return (
                    <FilterRow
                      key="type"
                      label={d.gallery.filterMarca}
                      options={types}
                      value={type}
                      onChange={changeType}
                      display={(v) => pType(v)}
                    />
                  );
                }
                if (key === "collection") {
                  return collections.length > 1 ? (
                    <FilterRow
                      key="collection"
                      label={d.gallery.filterColeccion}
                      options={[ALL, ...collections]}
                      value={collection}
                      onChange={setCollection}
                      display={(v) => (v === ALL ? d.gallery.todas : v)}
                    />
                  ) : null;
                }
                if (key === "finish") {
                  return finishes.length > 1 ? (
                    <FilterRow
                      key="finish"
                      label={d.gallery.filterAcabado}
                      options={[ALL, ...finishes]}
                      value={finish}
                      onChange={setFinish}
                      display={(v) => (v === ALL ? d.gallery.todos : pFin(v))}
                    />
                  ) : null;
                }
                if (key === "size") {
                  return sizes.length > 1 ? (
                    <FilterRow
                      key="size"
                      label={d.gallery.filterTamano}
                      options={[ALL, ...sizes]}
                      value={size}
                      onChange={setSize}
                      display={(v) => (v === ALL ? d.gallery.todos : v)}
                    />
                  ) : null;
                }
                return null;
              })}
            </div>
          </div>
        </Reveal>
        )}

        {/* ── Resultados ──────────────────────────────────────────────────── */}
        <motion.div
          ref={trackRef}
          layout
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4 [&::-webkit-scrollbar]:hidden"
        >
          {filtered.map((product) => (
            <CollectionCard
              key={product.id}
              product={product}
              onSelect={setSelected}
              domId={`prod-${product.id}`}
              highlighted={focusId === product.id}
            />
          ))}
        </motion.div>

        {/* Pista de deslizamiento (solo móvil) */}
        {filtered.length > 1 && (
          <p className="mt-3 text-center text-xs text-graphite/70 sm:hidden">
            ← {d.inspiration.swipeHint} →
          </p>
        )}

        {filtered.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-graphite">{d.gallery.noResults}</p>
            <button onClick={resetSubfilters} className="btn-ghost mt-5">
              {d.cta.restablecer}
            </button>
          </div>
        )}
      </div>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

/** Fila de filtros tipo "chips" con scroll horizontal en móvil. */
function FilterRow({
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
