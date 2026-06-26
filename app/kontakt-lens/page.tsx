import { Metadata } from "next";
import { getAllProductsServer, getBrandsWithCategoriesServer } from "@/lib/firestore-server";
import CatalogClient from "@/components/product/CatalogClient";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Lens Modelleri | Trend Optik Mersin",
  description:
    "Mersin'de kontakt lens ve renkli lens modelleri. Trend Optik'te markalara göre lens çeşitlerini keşfedin.",
  alternates: { canonical: "https://trendoptikmersin.com/kontakt-lens" },
  openGraph: {
    title: "Lens Modelleri | Trend Optik Mersin",
    description: "Mersin'de kontakt ve renkli lens modellerini markalara göre keşfedin.",
    url: "https://trendoptikmersin.com/kontakt-lens",
    type: "website",
  },
};

export default async function KontaktLensPage() {
  const products = await getAllProductsServer();
  const publishedProducts = products.filter((p) => p.status === "published");
  const brands = await getBrandsWithCategoriesServer();

  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20">
      <CatalogClient initialProducts={publishedProducts} brands={brands} lockedCategory="lens" />
    </main>
  );
}
