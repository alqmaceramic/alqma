import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileChrome from "@/components/MobileChrome";
import ToursIndex from "@/components/ToursIndex";

export const metadata: Metadata = {
  title: "جولات ثلاثية الأبعاد · 3D Tours · Elhadiri Ceramic",
  description:
    "جولات افتراضية 360° لأجواء السيراميك من الحضيري للسيراميك في طرابلس. · Immersive 360° 3D tours of our ceramic spaces.",
  alternates: { canonical: "/3d" },
};

export default function ToursPage() {
  return (
    <>
      <Header />
      <main>
        <ToursIndex />
      </main>
      <Footer />
      <MobileChrome />
    </>
  );
}
