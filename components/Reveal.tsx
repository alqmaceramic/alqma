"use client";

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

type RevealProps = {
  children: ReactNode;
  /** Retardo en segundos para escalonar la entrada de elementos */
  delay?: number;
  className?: string;
};

/**
 * Envoltorio de animación reutilizable: aparece desde abajo con un suave
 * fundido al entrar en el viewport. Respeta `prefers-reduced-motion`.
 *
 * Solo anima OPACIDAD + DESPLAZAMIENTO (sin `filter: blur`). Safari (sobre todo
 * iOS y versiones antiguas) tiene un fallo conocido animando `filter: blur()`:
 * la opacidad y la posición se resuelven, pero el blur NO vuelve a 0, dejando
 * las secciones VISIBLES PERO BORROSAS de forma permanente. Opacidad y
 * transform son fiables en todos los navegadores.
 *
 * Además usa `useInView` (detecta con fiabilidad los elementos ya visibles al
 * montar) y un guardián `pageshow`: al volver de otra pestaña el navegador
 * restaura desde bfcache y la animación no se re-dispara; con `persisted`
 * forzamos todo a visible para que nunca quede bloqueado.
 */
const Reveal = forwardRef<HTMLDivElement, RevealProps>(function Reveal(
  { children, delay = 0, className },
  forwardedRef,
) {
  const reduceMotion = useReducedMotion();
  const localRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(localRef, { once: true, margin: "-80px" });

  // Salvaguarda para el regreso desde bfcache (volver de otra pestaña).
  const [forceShow, setForceShow] = useState(false);
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setForceShow(true);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Combina la ref reenviada con la ref local que necesita useInView.
  const setRefs = (node: HTMLDivElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) {
      (forwardedRef as MutableRefObject<HTMLDivElement | null>).current = node;
    }
  };

  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 };
  const shown = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };

  return (
    <motion.div
      ref={setRefs}
      className={className}
      initial={hidden}
      animate={inView || forceShow ? shown : hidden}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
});

export default Reveal;
