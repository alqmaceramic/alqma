import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileChrome from "@/components/MobileChrome";
import ArticleView from "@/components/blog/ArticleView";
import ArticleJsonLd from "@/components/blog/ArticleJsonLd";
import { articles, getArticle } from "@/lib/blog";

type Params = { slug: string };

/** Genera una ruta estática por artículo (mejor SEO y rendimiento). */
export function generateStaticParams(): Params[] {
  return articles.map((a) => ({ slug: a.slug }));
}

/** Metadata por artículo, en árabe (idioma primario). */
export function generateMetadata({ params }: { params: Params }): Metadata {
  const a = getArticle(params.slug);
  if (!a) return { title: "Elhadiri Ceramic" };
  return {
    title: `${a.title.ar} · Elhadiri Ceramic`,
    description: a.excerpt.ar,
    alternates: { canonical: `/blog/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title.ar,
      description: a.excerpt.ar,
      url: `https://elhadiriceramic.com/blog/${a.slug}`,
      images: [{ url: "/og-cover.jpg", width: 1200, height: 630 }],
    },
  };
}

export default function ArticlePage({ params }: { params: Params }) {
  const a = getArticle(params.slug);
  if (!a) notFound();

  return (
    <>
      <Header />
      <main>
        <ArticleView slug={params.slug} />
      </main>
      <Footer />
      <ArticleJsonLd slug={params.slug} />
      <MobileChrome />
    </>
  );
}
