"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Product, resolveCategory } from "@/lib/firestore-server";
import { PRODUCT_CATEGORIES, ProductCategory, categoryMeta, isProductCategory } from "@/lib/constants";
import PremiumProductCard from "@/components/product/PremiumProductCard";

export default function BrandCategoryGrid({
  products,
  brandName,
}: {
  products: Product[];
  brandName: string;
}) {
  // Geldiği kategori bağlamı (?kategori=gunes|optik|lens)
  const urlCat = useSearchParams().get("kategori");

  // Bu markanın ürünlerinin bulunduğu kategoriler
  const availableCategories = useMemo(() => {
    const present = new Set<ProductCategory>();
    products.forEach((p) => {
      const c = resolveCategory(p);
      if (c) present.add(c);
    });
    return PRODUCT_CATEGORIES.filter((c) => present.has(c.value)).map((c) => c.value);
  }, [products]);

  // Aktif kategori: URL'den gelir; yoksa markanın ilk kategorisi.
  // (B seçeneği: marka sayfası tek kategoriye kilitli, geçiş yok, karma yok.)
  const active: ProductCategory | null = isProductCategory(urlCat)
    ? urlCat
    : availableCategories[0] ?? null;

  const filtered = useMemo(
    () => (active ? products.filter((p) => resolveCategory(p) === active) : []),
    [products, active]
  );

  const activeMeta = active ? categoryMeta(active) : undefined;

  return (
    <>
      {/* Kategori etiketi — bu sayfanın hangi kategoriyi gösterdiğini belirtir (geçiş yok) */}
      {activeMeta && (
        <div className="flex items-center gap-3 mb-8">
          <span className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[var(--accent-gold)] text-black">
            {activeMeta.label}
          </span>
          <span className="text-white/30 text-sm">{brandName} koleksiyonu</span>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((product) => (
            <PremiumProductCard key={product.id} product={product} brandName={brandName} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 border border-dashed border-white/10 rounded-[2.5rem]">
          <p className="text-white/30 text-lg mb-2">
            {brandName} için {activeMeta ? activeMeta.label.toLowerCase() : "bu"} kategorisinde henüz ürün yok.
          </p>
          <p className="text-white/20 italic font-light tracking-widest text-xs uppercase">
            Diğer kategorilere menüden ulaşabilirsiniz.
          </p>
        </div>
      )}
    </>
  );
}
