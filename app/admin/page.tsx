import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";

/**
 * Panel de contenido (/admin) — herramienta LOCAL para gestionar la one-page de
 * Alqma sin tocar archivos a mano: textos de la portada (EN/ES/AR), fotos de
 * ambientes y marcas. Guarda en data/ y /public/catalog, regenera el manifest
 * y puede publicar a GitHub.
 *
 * Las rutas /api/admin/* devuelven 403 en producción, así que el panel solo
 * funciona ejecutando el proyecto en local (`npm run dev`).
 */
export const metadata: Metadata = {
  title: "Content panel · Alqma Ceramic",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
