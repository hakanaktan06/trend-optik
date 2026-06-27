import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { MessageCircle, Sparkles, ArrowRight } from "lucide-react";
import { getAllBrandsServer, getProductsByBrandServer, resolveBrandCategories } from "@/lib/firestore-server";
import BrandCategoryGrid from "@/components/product/BrandCategoryGrid";

export const revalidate = 60;

export async function generateStaticParams() {
  const brands = await getAllBrandsServer();
  return brands.map((b) => ({ slug: b.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const brands = await getAllBrandsServer();
  const brand = brands.find(b => b.slug === p.slug);

  if (!brand) return { title: "Marka Bulunamadı" };

  const title = `Mersin ${brand.name} Gözlük & Güneş Gözlüğü`;
  const description = `Mersin'de ${brand.name} gözlük ve güneş gözlüğü modellerini Trend Optik'te keşfedin. Orijinal ${brand.name} koleksiyonu, WhatsApp'tan hemen bilgi alın.`;

  return {
    title,
    description,
    alternates: { canonical: `https://trendoptikmersin.com/marka/${p.slug}` },
    openGraph: {
      title: `${title} | Trend Optik Mersin`,
      description,
      url: `https://trendoptikmersin.com/marka/${p.slug}`,
      type: "website",
    },
  };
}

export default async function BrandPage({ params }: Props) {
  const p = await params;
  const brands = await getAllBrandsServer();
  const brand = brands.find(b => b.slug === p.slug);

  if (!brand) return notFound();

  const products = await getProductsByBrandServer(p.slug);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": "https://trendoptikmersin.com/" },
      { "@type": "ListItem", "position": 2, "name": brand.name, "item": `https://trendoptikmersin.com/marka/${p.slug}` },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": `${brand.name} Gözlük Koleksiyonu — Trend Optik Mersin`,
    "url": `https://trendoptikmersin.com/marka/${p.slug}`,
    "description": `Mersin'de ${brand.name} gözlük ve güneş gözlüğü modellerini Trend Optik'te bulun.`,
    "mainEntity": {
      "@type": "ItemList",
      "itemListElement": products.slice(0, 20).map((prod, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "url": `https://trendoptikmersin.com/product/${prod.id}`,
        "name": `${brand.name} ${prod.model} — ${prod.name}`,
      })),
    },
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#050505]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />

      <div className="container-premium">

        {/* Brand Header */}
        <div className="mb-12 text-center md:text-left flex flex-col md:flex-row items-center gap-8 border-b border-white/10 pb-8">
          {brand.logoUrl && (
            <div
              className="w-32 h-32 relative rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center p-4"
              style={{ background: brand.logoBg || "#ffffff" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.logoUrl}
                alt={`${brand.name} — Trend Optik Mersin`}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white mb-2">{brand.name}</h1>
            <p className="text-white/40 tracking-wider uppercase text-sm font-medium">Mersin Koleksiyonu</p>
            <p className="text-white/30 text-sm leading-relaxed mt-3 max-w-xl">
              Mersin&apos;de {brand.name} gözlük ve güneş gözlüğü modellerini Trend Optik&apos;te bulabilirsiniz. Tüm ürünlerimiz distribütör güvenceli orijinal ürünlerdir.
            </p>
          </div>
        </div>

        {/* Products Grid — marka içi kategori geçişli (Güneş / Optik / Lens) */}
        {products.length > 0 ? (
          <Suspense fallback={<div className="py-24" />}>
            <BrandCategoryGrid
              products={products}
              brandName={brand.name}
              brandCategories={resolveBrandCategories(brand, products)}
            />
          </Suspense>
        ) : (
          /* Ürünü olmayan marka — "çok yakında" vitrin sayfası */
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent px-6 py-20 md:py-28 text-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[var(--accent-gold)]/10 blur-[120px] rounded-[100%] pointer-events-none" />
            <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-[var(--accent-gold)]/10 border border-[var(--accent-gold)]/20 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-[var(--accent-gold)]" />
              </div>
              <div>
                <span className="text-[var(--accent-gold)] text-[11px] tracking-[0.4em] uppercase font-bold mb-3 block">
                  Çok Yakında
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
                  {brand.name} koleksiyonu hazırlanıyor
                </h2>
                <p className="text-white/40 font-light leading-relaxed">
                  {brand.name} güneş gözlüğü ve numaralı gözlük modellerimiz çok yakında burada.
                  Stok ve fiyat bilgisi için hemen WhatsApp&apos;tan bize yazabilirsiniz.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <a
                  href={`https://wa.me/905312075818?text=${encodeURIComponent(`Merhaba, ${brand.name} modelleri hakkında bilgi almak istiyorum.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[var(--accent-gold)] text-black font-bold rounded-full transition-transform hover:scale-105"
                >
                  <MessageCircle size={18} /> WhatsApp&apos;tan Sor
                </a>
                <Link
                  href="/katalog"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full font-medium transition-all"
                >
                  Tüm Koleksiyon <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
