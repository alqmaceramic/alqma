"use client";

import Image from "next/image";

/**
 * Envoltorio de next/image para imágenes de marca/producto.
 * - Lazy loading por defecto (excepto cuando priority=true, p. ej. el hero).
 * - Sirve los placeholders SVG sin optimizar (unoptimized) y las fotos reales
 *   (.webp/.jpg) optimizadas por Next.
 * - Usa `fill`, por lo que el contenedor padre debe ser `relative` con tamaño.
 *
 * Cuando sustituyas un placeholder por la imagen real, basta con cambiar `src`
 * a la ruta /brands/{slug}/...webp — este componente la optimizará automáticamente.
 */
export default function BrandImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const isSvg = src.endsWith(".svg");

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      unoptimized={isSvg}
      className={`object-cover ${className}`}
    />
  );
}
