import { Metadata } from "next";
import { getAllProductsServer, getBrandsWithCategoriesServer } from "@/lib/firestore-server";
import CatalogClient from "@/components/product/CatalogClient";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Güneş Gözlüğü Modelleri | Trend Optik Mersin",
  description:
    "Mersin'de Ray-Ban, Prada, Gucci, Oakley güneş gözlüğü modelleri. %100 orijinal, polarize ve UV400 korumalı güneş gözlüklerini Trend Optik'te markalara göre keşfedin.",
  alternates: { canonical: "https://trendoptikmersin.com/gunes-gozlugu" },
  openGraph: {
    title: "Güneş Gözlüğü Modelleri | Trend Optik Mersin",
    description:
      "Mersin'de orijinal güneş gözlüğü modelleri. Ray-Ban, Prada, Gucci, Oakley ve daha fazlası markalara göre.",
    url: "https://trendoptikmersin.com/gunes-gozlugu",
    type: "website",
  },
};

export default async function GunesGozluguPage() {
  const products = await getAllProductsServer();
  const publishedProducts = products.filter((p) => p.status === "published");
  const brands = await getBrandsWithCategoriesServer();

  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20">
      <CatalogClient initialProducts={publishedProducts} brands={brands} lockedCategory="gunes" />
    </main>
  );
}
