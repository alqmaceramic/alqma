import type { Metadata } from "next";
import Header from "@/components/Header";
import GaleriaIntro from "@/components/GaleriaIntro";
import Inspiration from "@/components/Inspiration";
import Footer from "@/components/Footer";
import MobileChrome from "@/components/MobileChrome";

/**
 * Página /galeria — ambientes reales con nuestras cerámicas (antes era una
 * sección de la portada). Como /catalogo, vive en su propia ruta y puede
 * mapearse a un subdominio (p. ej. galeria.elhadiriceramic.com) al desplegar.
 */
export const metadata: Metadata = {
  title: "Galería · Elhadiri Ceramic",
  description:
    "Ambientes reales con nuestras cerámicas. Explora por categoría y descubre los materiales usados en cada espacio.",
};

export default function GaleriaPage() {
  return (
    <>
      <Header />
      <main>
        <GaleriaIntro />
        <Inspiration hideHeading />
      </main>
      <Footer />
      <MobileChrome />
    </>
  );
}
