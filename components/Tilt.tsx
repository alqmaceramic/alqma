"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import type { ReactNode } from "react";

type TiltProps = {
  children: ReactNode;
  className?: string;
  /** Inclinación máxima en grados. */
  max?: number;
};

/**
 * Envoltorio de inclinación 3D: el contenido se inclina hacia el cursor con
 * perspectiva y vuelve a plano con un muelle al salir.
 * Respeta `prefers-reduced-motion` (sin inclinación).
 */
export default function Tilt({ children, className, max = 8 }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Posición normalizada del cursor (0..1) sobre el elemento.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const config = { stiffness: 150, damping: 18, mass: 0.4 };
  const sx = useSpring(px, config);
  const sy = useSpring(py, config);

  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function reset() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: 900,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
