import type { Metadata } from "next";
import Header from "@/components/Header";
import CatalogIntro from "@/components/CatalogIntro";
import ProductGallery from "@/components/ProductGallery";
import Footer from "@/components/Footer";
import MobileChrome from "@/components/MobileChrome";
import VisualizerFab from "@/components/VisualizerFab";

/**
 * Página /catalogo — catálogo completo de productos (área profesional).
 * Aquí vive toda la galería filtrable de referencias (tipo, colección, acabado,
 * tamaño). La página de inicio solo muestra la Galería de ambientes; los
 * materiales de cada ambiente enlazan a este catálogo.
 *
 * Nota: cuando el sitio se despliegue, esta ruta puede mapearse a un subdominio
 * (p. ej. catalogo.tudominio.com) mediante una regla de host del servidor.
 */
export const metadata: Metadata = {
  title: "Catálogo profesional · Elhadiri Ceramic",
  description:
    "Catálogo completo de productos por tipo, colección, acabado y tamaño.",
};

export default function CatalogPage() {
  return (
    <>
      <Header />
      <main>
        <CatalogIntro />
        <ProductGallery />
      </main>
      <Footer />
      <MobileChrome />
      {/* Botón flotante del visualizador de ambientes (junto a WhatsApp/subir) */}
      <VisualizerFab />
    </>
  );
}
