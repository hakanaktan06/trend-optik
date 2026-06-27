"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Product, resolveCategory } from "@/lib/firestore-server";
import { PRODUCT_CATEGORIES, ProductCategory, categoryMeta, isProductCategory } from "@/lib/constants";
import PremiumProductCard from "@/components/product/PremiumProductCard";

export default function BrandCategoryGrid({
  products,
  brandName,
  brandCategories = [],
}: {
  products: Product[];
  brandName: string;
  brandCategories?: ProductCategory[];
}) {
  // Geldiği kategori bağlamı (?kategori=gunes|optik|lens)
  const urlCat = useSearchParams().get("kategori");
  const [search, setSearch] = useState("");

  // Bu markanın ürünlerinin bulunduğu kategoriler
  const availableCategories = useMemo(() => {
    const present = new Set<ProductCategory>();
    products.forEach((p) => {
      const c = resolveCategory(p);
      if (c) present.add(c);
    });
    return PRODUCT_CATEGORIES.filter((c) => present.has(c.value)).map((c) => c.value);
  }, [products]);

  // Aktif kategori (B seçeneği — tek kategoriye kilitli, geçiş/karma yok):
  //  1) URL'deki kategori (optik bağlamından gelindiyse optik)
  //  2) yoksa markanın atanmış kategorisi (güneş'e düşmesin diye)
  //  3) o da yoksa markanın ürünlerinden ilk kategori
  const active: ProductCategory | null = isProductCategory(urlCat)
    ? urlCat
    : brandCategories[0] ?? availableCategories[0] ?? null;

  const filtered = useMemo(() => {
    let result = active ? products.filter((p) => resolveCategory(p) === active) : [];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.model?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, active, search]);

  const activeMeta = active ? categoryMeta(active) : undefined;

  return (
    <>
      {/* Üst bar: kategori etiketi (geçiş yok) + model/numara arama */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        {activeMeta ? (
          <div className="flex items-center gap-3">
            <span className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[var(--accent-gold)] text-black">
              {activeMeta.label}
            </span>
            <span className="text-white/30 text-sm">{brandName} koleksiyonu</span>
          </div>
        ) : (
          <span />
        )}

        <div className="relative w-full sm:w-72 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-[var(--accent-gold)] transition-colors" />
          <input
            type="text"
            placeholder="Model / numara ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-full py-3 pl-12 pr-6 text-white focus:outline-none focus:border-[var(--accent-gold)]/50 transition-all font-light"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((product) => (
            <PremiumProductCard key={product.id} product={product} brandName={brandName} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 border border-dashed border-white/10 rounded-[2.5rem]">
          <p className="text-white/30 text-lg mb-2">
            {search
              ? "Aramanıza uygun ürün bulunamadı."
              : `${brandName} için ${activeMeta ? activeMeta.label.toLowerCase() : "bu"} kategorisinde henüz ürün yok.`}
          </p>
          <p className="text-white/20 italic font-light tracking-widest text-xs uppercase">
            {search ? "Farklı bir model deneyin." : "Diğer kategorilere menüden ulaşabilirsiniz."}
          </p>
        </div>
      )}
    </>
  );
}
