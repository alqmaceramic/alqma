"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { roomPhotos, tourSrc, roomTourMode, localize } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import PanoViewer from "./PanoViewer";

/**
 * Visor de tour 3D/360º a pantalla completa.
 *
 * Dos modos (ver `roomTourMode`):
 *  - "pano"  → VISOR PROPIO (PanoViewer, WebGL sin dependencias) con las
 *              panorámicas equirectangulares subidas en el admin. UI de marca:
 *              pista de arrastre, miniaturas de vistas, giroscopio y
 *              pantalla completa.
 *  - "embed" → respaldo con el iframe de Panoee pegado en el admin.
 */
export default function TourViewer({ slug }: { slug: string }) {
  const { d, lang } = useI18n();
  const room = roomPhotos.find((r) => r.slug === slug);
  const mode = room ? roomTourMode(room) : null;

  const [scene, setScene] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);
  const [gyro, setGyro] = useState(false);
  const [gyroAvailable, setGyroAvailable] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  // ¿Hay giroscopio? (solo se ofrece el botón en dispositivos táctiles)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    setGyroAvailable(touch && "DeviceOrientationEvent" in window);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleGyro = useCallback(async () => {
    if (gyro) {
      setGyro(false);
      return;
    }
    // iOS exige permiso explícito.
    const AnyOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    try {
      if (typeof AnyOrient.requestPermission === "function") {
        const res = await AnyOrient.requestPermission();
        if (res !== "granted") return;
      }
      setGyro(true);
    } catch {
      /* denegado → seguimos con arrastre */
    }
  }, [gyro]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void shellRef.current?.requestFullscreen?.();
  }, []);

  if (!room || !mode) return null;
  const title = localize(room.title, lang);

  // ── Modo respaldo: embed de Panoee ────────────────────────────────────────
  if (mode === "embed") {
    const src = tourSrc(room.tour3d?.embed)!;
    return (
      <div className="fixed inset-0 flex flex-col bg-charcoal">
        <TopBar backLabel={d.navLabels[1]} title={title} />
        <iframe
          src={src}
          title={title}
          allow="fullscreen; accelerometer; gyroscope; magnetometer; xr-spatial-tracking; vr; autoplay"
          allowFullScreen
          className="w-full flex-1 border-0"
        />
      </div>
    );
  }

  // ── Modo propio: PanoViewer ───────────────────────────────────────────────
  const panos = room.panoramas!;
  return (
    <div ref={shellRef} className="fixed inset-0 flex flex-col bg-charcoal">
      <TopBar backLabel={d.navLabels[1]} title={title} badge={d.tour.badge} />

      <div className="relative flex-1 overflow-hidden">
        <PanoViewer
          src={panos[scene]}
          gyro={gyro}
          className="absolute inset-0 h-full w-full"
          onLoaded={() => setLoaded(true)}
          onFirstInteraction={() => setHintVisible(false)}
        />

        {/* Carga */}
        <AnimatePresence>
          {!loaded && (
            <motion.div
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 bg-charcoal"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                className="h-10 w-10 rounded-full border-2 border-ivory/20 border-t-ivory"
              />
              <p className="text-sm text-ivory/70">{d.tour.loading}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pista "arrastra para explorar" — desaparece al primer gesto */}
        <AnimatePresence>
          {loaded && hintVisible && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center"
            >
              <span className="flex items-center gap-3 rounded-full bg-charcoal/60 px-5 py-2.5 text-sm text-ivory backdrop-blur-md">
                <motion.svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  animate={{ x: [-4, 4, -4] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  aria-hidden
                >
                  <path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4" />
                </motion.svg>
                {d.tour.dragHint}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controles (giroscopio / pantalla completa) */}
        <div className="absolute bottom-6 end-4 z-10 flex flex-col gap-2">
          {gyroAvailable && (
            <button
              type="button"
              onClick={toggleGyro}
              aria-pressed={gyro}
              aria-label={gyro ? d.tour.gyroOff : d.tour.gyroOn}
              title={gyro ? d.tour.gyroOff : d.tour.gyroOn}
              className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
                gyro
                  ? "bg-terracotta text-ivory"
                  : "bg-ivory/10 text-ivory hover:bg-ivory/20"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="3.2" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4.2" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(60 12 12)" />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? d.tour.exitFullscreen : d.tour.fullscreen}
            title={isFullscreen ? d.tour.exitFullscreen : d.tour.fullscreen}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory/10 text-ivory backdrop-blur-md transition-colors hover:bg-ivory/20"
          >
            {isFullscreen ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            )}
          </button>
        </div>

        {/* Miniaturas de vistas (si hay varias panorámicas) */}
        {panos.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center">
            <div className="flex max-w-[85vw] gap-2 overflow-x-auto rounded-2xl bg-charcoal/55 p-2 backdrop-blur-md">
              {panos.map((p, i) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setScene(i);
                    setHintVisible(false);
                  }}
                  aria-label={`${d.tour.scenes} ${i + 1}`}
                  aria-current={i === scene}
                  className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg transition-all ${
                    i === scene
                      ? "ring-2 ring-ivory"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={encodeURI(p)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Barra superior mínima: volver + título (+ insignia del visor propio). */
function TopBar({
  backLabel,
  title,
  badge,
}: {
  backLabel: string;
  title: string;
  badge?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <a
        href="/galeria"
        className="inline-flex items-center gap-2 rounded-full bg-ivory/10 px-4 py-2 text-sm font-medium text-ivory backdrop-blur transition-colors hover:bg-ivory/20"
      >
        <span className="rtl:rotate-180">←</span>
        {backLabel}
      </a>
      <span className="truncate text-sm font-medium text-ivory/90">{title}</span>
      {badge ? (
        <span className="hidden rounded-full border border-ivory/25 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-ivory/80 sm:block">
          {badge}
        </span>
      ) : (
        <span className="hidden w-24 sm:block" />
      )}
    </div>
  );
}
