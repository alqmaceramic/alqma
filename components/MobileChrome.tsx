import WhatsAppButton from "./WhatsAppButton";
import BackToTop from "./BackToTop";
import MobileTabBar from "./MobileTabBar";

/**
 * Cromo flotante para páginas públicas: botón de WhatsApp, "volver arriba" y la
 * barra inferior de navegación (móvil). Incluye un separador para que la barra
 * no tape el pie de página. NO se usa en /admin.
 */
export default function MobileChrome() {
  return (
    <>
      <div aria-hidden className="h-16 md:hidden" />
      <WhatsAppButton />
      <BackToTop />
      <MobileTabBar />
    </>
  );
}
