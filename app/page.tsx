import AlqmaHeader from "@/components/alqma/AlqmaHeader";
import AlqmaHero from "@/components/alqma/AlqmaHero";
import AlqmaMarquee from "@/components/alqma/AlqmaMarquee";
import AlqmaAbout from "@/components/alqma/AlqmaAbout";
import AlqmaPillars from "@/components/alqma/AlqmaPillars";
import AlqmaBrands from "@/components/alqma/AlqmaBrands";
import AlqmaRetail from "@/components/alqma/AlqmaRetail";
import AlqmaContact from "@/components/alqma/AlqmaContact";
import AlqmaFooter from "@/components/alqma/AlqmaFooter";

/**
 * alqmaceramic.com — one-page informativa de la empresa matriz (Alqma
 * Ceramic), estética "dark luxe". Flujo: hero → marquee de marcas → quiénes
 * somos → qué hacemos → porfolio → división comercial (Elhadiri) → contacto.
 *
 * Las páginas del sitio comercial (/galeria, /catalogo, /blog, /admin) siguen
 * existiendo pero ya no se enlazan desde aquí.
 */
export default function Home() {
  return (
    <div className="bg-night text-bone">
      <AlqmaHeader />
      <main>
        <AlqmaHero />
        <AlqmaMarquee />
        <AlqmaAbout />
        <AlqmaPillars />
        <AlqmaBrands />
        <AlqmaRetail />
        <AlqmaContact />
      </main>
      <AlqmaFooter />
    </div>
  );
}
