import { Metadata } from "next";
import { getAllProductsServer, getBrandsWithCategoriesServer } from "@/lib/firestore-server";
import CatalogClient from "@/components/product/CatalogClient";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Optik & Numaralı Gözlük Çerçeveleri | Trend Optik Mersin",
  description:
    "Mersin'de numaralı gözlük (optik) çerçeve modelleri. Ray-Ban, Prada, Gucci, Tom Ford optik çerçeveleri Trend Optik'te markalara göre keşfedin.",
  alternates: { canonical: "https://trendoptikmersin.com/optik" },
  openGraph: {
    title: "Optik & Numaralı Gözlük Çerçeveleri | Trend Optik Mersin",
    description:
      "Mersin'de orijinal numaralı gözlük çerçeveleri. Markalara göre optik koleksiyonunu keşfedin.",
    url: "https://trendoptikmersin.com/optik",
    type: "website",
  },
};

export default async function OptikPage() {
  const products = await getAllProductsServer();
  const publishedProducts = products.filter((p) => p.status === "published");
  const brands = await getBrandsWithCategoriesServer();

  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20">
      <CatalogClient initialProducts={publishedProducts} brands={brands} lockedCategory="optik" />
    </main>
  );
}
