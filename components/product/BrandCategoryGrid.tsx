"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Product, resolveCategory } from "@/lib/firestore-server";
import { PRODUCT_CATEGORIES, ProductCategory, isProductCategory } from "@/lib/constants";
import PremiumProductCard from "@/components/product/PremiumProductCard";

export default function BrandCategoryGrid({
  products,
  brandName,
}: {
  products: Product[];
  brandName: string;
}) {
  // Menüden gelen ?kategori=gunes|optik|lens ile açılış kategorisi
  const urlCat = useSearchParams().get("kategori");
  const [category, setCategory] = useState<ProductCategory | "all">(
    isProductCategory(urlCat) ? urlCat : "all"
  );

  // Bu markada ürünü olan kategoriler (boş kategori sekmesi gösterilmez)
  const availableCategories = useMemo(() => {
    const present = new Set<ProductCategory>();
    products.forEach((p) => {
      const c = resolveCategory(p);
      if (c) present.add(c);
    });
    return PRODUCT_CATEGORIES.filter((c) => present.has(c.value));
  }, [products]);

  const filtered = useMemo(() => {
    if (category === "all") return products;
    return products.filter((p) => resolveCategory(p) === category);
  }, [products, category]);

  return (
    <>
      {/* Marka içi kategori geçişi — yalnızca 1'den fazla kategori varsa */}
      {availableCategories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setCategory("all")}
            className={`px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all ${
              category === "all"
                ? "bg-white text-black"
                : "bg-white/5 text-white/50 hover:text-white border border-white/10"
            }`}
          >
            Tümü
          </button>
          {availableCategories.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all ${
                category === c.value
                  ? "bg-[var(--accent-gold)] text-black shadow-[0_0_15px_rgba(201,169,110,0.35)]"
                  : "bg-white/5 text-white/50 hover:text-white border border-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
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
          <p className="text-white/30 text-lg mb-2">Bu kategoride henüz ürün eklenmemiş.</p>
          <p className="text-white/20 italic font-light tracking-widest text-xs uppercase">
            Diğer kategorilere göz atabilirsiniz.
          </p>
        </div>
      )}
    </>
  );
}
