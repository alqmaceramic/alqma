import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileChrome from "@/components/MobileChrome";
import BlogList from "@/components/blog/BlogList";

/**
 * /blog — índice de artículos. Aporta contenido textual (SEO) y enlaza a cada
 * artículo. La metadata va en árabe (idioma primario del sitio).
 */
export const metadata: Metadata = {
  title: "المدوّنة · نصائح ومقالات عن السيراميك · Elhadiri Ceramic",
  description:
    "مقالات ونصائح عن اختيار السيراميك والبورسلان والبلاط في ليبيا: كيف تختار، السيراميك الإسباني، والحجم الكبير. · Articles and tips on choosing ceramic in Tripoli, Libya.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <>
      <Header />
      <main>
        <BlogList />
      </main>
      <Footer />
      <MobileChrome />
    </>
  );
}
