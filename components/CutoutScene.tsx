"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import type { VisualizerCutout } from "@/data/catalog";
import {
  parseTileSize,
  tiledBackground,
  PLASTER,
  DEFAULT_GROUT,
  type Grout,
} from "@/lib/tile-pattern";

/**
 * Escena de RECORTE del visualizador — compartida por el sitio y por el editor
 * del admin (WYSIWYG: lo que se ajusta es lo que se ve).
 *
 * Idea: la FOTO real del ambiente tiene las zonas de azulejo borradas a
 * transparencia (PNG). El azulejo se dibuja DEBAJO y asoma por los huecos, con
 * las luces/sombras/muebles de la foto encima (opacos) → composición realista
 * sin deformar nada. `floorLine` separa pared (arriba) de suelo (abajo) y el
 * suelo se inclina `floorTilt` grados para dar perspectiva.
 */

export type SurfaceTile = { image: string; size: string } | null;

export default function CutoutScene({
  photo,
  cutout,
  floor,
  wall,
  /** Sobrescribe la orientación por defecto de la escena (elección del visitante). */
  floorLandscape,
  wallLandscape,
  /** Multiplicador de escala del azulejo (zoom del visitante; 1 = escena). */
  scaleFactor = 1,
  /** Junta configurable (color + grosor). */
  grout = DEFAULT_GROUT,
  perspective = 1100,
  className,
  children,
}: {
  photo: string;
  cutout: VisualizerCutout;
  floor?: SurfaceTile;
  wall?: SurfaceTile;
  floorLandscape?: boolean;
  wallLandscape?: boolean;
  scaleFactor?: number;
  grout?: Grout;
  perspective?: number;
  className?: string;
  children?: ReactNode;
}) {
  const [ratio, setRatio] = useState<number | null>(null); // alto/ancho de la foto

  const floorCm = floor ? parseTileSize(floor.size) : null;
  const wallCm = wall ? parseTileSize(wall.size) : null;
  const floorBg: CSSProperties =
    floor && floorCm
      ? tiledBackground(
          floor.image,
          floorCm,
          floorLandscape ?? cutout.floorLandscape,
          cutout.floorScale * scaleFactor,
          grout,
        )
      : PLASTER;
  const wallBg: CSSProperties =
    wall && wallCm
      ? tiledBackground(
          wall.image,
          wallCm,
          wallLandscape ?? cutout.wallLandscape,
          cutout.wallScale * scaleFactor,
          grout,
        )
      : PLASTER;

  return (
    <div className={className}>
      <div
        className="relative w-full"
        style={{ aspectRatio: ratio ? `${1 / ratio}` : "3 / 2" }}
      >
        {/* Azulejo DEBAJO — asoma por los huecos transparentes de la foto */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            perspective: `${perspective}px`,
            perspectiveOrigin: `50% ${cutout.floorLine}%`,
          }}
        >
          {/* Pared (plano frontal) */}
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: `${cutout.floorLine}%`, ...wallBg }}
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
          </div>
          {/* Suelo (en fuga) */}
          <div
            className="absolute inset-x-0"
            style={{
              top: `${cutout.floorLine}%`,
              height: "1500px",
              transformOrigin: "top center",
              transform: `rotateX(${cutout.floorTilt}deg)`,
              ...floorBg,
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-charcoal/15 to-transparent" />
          </div>
        </div>

        {/* La FOTO encima (opaca salvo los huecos) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={encodeURI(photo)}
          alt=""
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth > 0)
              setRatio(img.naturalHeight / img.naturalWidth);
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Capa extra del consumidor (overlay de edición del admin, etc.) */}
        {children}
      </div>
    </div>
  );
}
