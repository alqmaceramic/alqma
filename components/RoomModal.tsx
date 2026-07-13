"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { productById, localize, roomImageCrop, roomHasTour, type RoomPhoto } from "@/data/catalog";

/**
 * Modal de un ambiente (sección Galería). Al hacer clic en la foto se abre aquí:
 * la imagen del ambiente a tamaño completo arriba y, debajo, los materiales /
 * cerámicas usadas en grande (foto, nombre, tipo, acabado y tamaño). Para
 * muebles de baño y grifería se resalta el tamaño. Cada material enlaza a la
 * ficha completa en el catálogo profesional (/catalogo).
 */
const FIXTURE_TYPES = new Set(["Muebles de baño", "Grifería"]);

export default function RoomModal({
  room,
  onClose,
}: {
  room: RoomPhoto | null;
  onClose: () => void;
}) {
  const { d, lang, pTitle, pFin, pType } = useI18n();
  const title = room ? localize(room.title, lang) : "";
  const description = room ? localize(room.description, lang) : "";

  // Cerrar con Escape + bloquear scroll de fondo.
  useEffect(() => {
    if (!room) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [room, onClose]);

  const materials = room?.usedTiles ?? [];
  // Ids de catálogo de los materiales emparejados (para enlazar al catálogo).
  const matchedIds = Array.from(
    new Set(
      materials
        .map((t) => t.matchedProductId)
        .filter((id): id is string => !!id),
    ),
  );

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div
            className="fixed inset-0 bg-charcoal/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative my-auto w-full max-w-5xl overflow-hidden rounded-3xl bg-ivory shadow-card"
          >
            {/* Cerrar */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="absolute end-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/45 text-ivory backdrop-blur-md transition-colors hover:bg-charcoal/70"
            >
              ✕
            </button>

            {/* Botón "3D" (si el ambiente tiene tour) — abre /3d/<slug>. */}
            {room && roomHasTour(room) && (
              <a
                href={`/3d/${room.slug}`}
                onClick={onClose}
                aria-label={`3D tour: ${title}`}
                title="View 3D tour"
                className="absolute start-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-charcoal/55 px-4 py-2.5 text-sm font-semibold text-ivory backdrop-blur-md transition-colors hover:bg-charcoal/80"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 2 3 7v10l9 5 9-5V7z" />
                  <path d="M3 7l9 5 9-5M12 12v10" />
                </svg>
                3D
              </a>
            )}

            {/* Imagen del ambiente (hero) — grande, sin texto encima.
                En móvil ocupa una altura mayor para verse bien. */}
            <div className="w-full overflow-hidden bg-charcoal">
              {room.images[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={encodeURI(room.images[0])}
                  alt={title}
                  style={{
                    objectPosition: `${roomImageCrop(room, room.images[0]).x}% ${roomImageCrop(room, room.images[0]).y}%`,
                  }}
                  className="h-[48vh] w-full object-cover sm:h-auto sm:max-h-[68vh]"
                />
              )}
            </div>

            {/* Título debajo de la imagen + materiales usados */}
            <div className="px-6 py-8 md:px-10 md:py-10">
              <div className="mb-8">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-graphite">
                  {d.inspiration.inThisSpace}
                </p>
                <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-charcoal md:text-4xl">
                  {title}
                </h3>
                {description && (
                  <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-graphite">
                    {description}
                  </p>
                )}
              </div>

              {materials.length === 0 ? (
                <p className="text-center text-sm text-graphite/80">
                  {d.inspiration.notSpecified}
                </p>
              ) : (
                <>
                  <div className="mb-6 flex items-center gap-4">
                    <span className="text-xs font-medium uppercase tracking-[0.18em] text-graphite">
                      {d.inspiration.usedTilesTitle}
                    </span>
                    <span className="h-px flex-1 bg-stone/70" />
                  </div>

                  <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                    {materials.map((t, idx) => {
                      const matched = t.matchedProductId
                        ? productById(t.matchedProductId)
                        : undefined;
                      const size = matched?.size || t.size;
                      const isFixture = matched
                        ? FIXTURE_TYPES.has(matched.brand)
                        : false;
                      const name = matched ? pTitle(matched.title) : t.product;
                      const meta = [
                        matched ? pType(matched.brand) : t.brand,
                        matched ? pFin(matched.finish) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ");

                      const inner = (
                        <>
                          <div className="aspect-square w-full overflow-hidden bg-stone">
                            {matched?.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={encodeURI(matched.image)}
                                alt={name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.06]"
                              />
                            )}
                          </div>
                          <div className="p-4">
                            <p className="text-[15px] font-semibold leading-snug text-charcoal">
                              {name}
                            </p>
                            {meta && (
                              <p className="mt-1 text-xs text-graphite">{meta}</p>
                            )}
                            {size && (
                              <span
                                className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                                  isFixture
                                    ? "bg-terracotta/12 text-terracotta"
                                    : "bg-sand text-charcoal"
                                }`}
                              >
                                {d.modal.tamano}: {size}
                              </span>
                            )}
                          </div>
                        </>
                      );

                      const cardClass =
                        "group block overflow-hidden rounded-2xl border border-stone/70 bg-ivory shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-charcoal hover:shadow-card";

                      return matched ? (
                        <a
                          key={`${t.productSlug}-${t.size}-${idx}`}
                          href={`/catalogo?focus=${encodeURIComponent(matched.id)}`}
                          onClick={onClose}
                          className={cardClass}
                          title={d.inspiration.viewInCatalog}
                        >
                          {inner}
                        </a>
                      ) : (
                        <div
                          key={`${t.productSlug}-${t.size}-${idx}`}
                          className={cardClass}
                        >
                          {inner}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-10 text-center">
                    <a
                      href={
                        matchedIds.length >= 1
                          ? `/catalogo?ids=${matchedIds.map(encodeURIComponent).join(",")}`
                          : "/catalogo"
                      }
                      onClick={onClose}
                      className="btn-primary"
                    >
                      {matchedIds.length > 1
                        ? d.inspiration.findInCatalog
                        : matchedIds.length === 1
                          ? d.inspiration.viewInCatalog
                          : d.cta.verProductos}
                    </a>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
