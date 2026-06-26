"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import OrderLookup from "@/components/home/OrderLookup";
import { Product, Brand, resolveCategory } from "@/lib/firestore-server";
import { PRODUCT_CATEGORIES, ProductCategory, categoryMeta } from "@/lib/constants";
import PremiumProductCard from "@/components/product/PremiumProductCard";

export default function CatalogClient({
  initialProducts,
  brands,
  lockedCategory,
}: {
  initialProducts: Product[];
  brands: Brand[];
  lockedCategory?: ProductCategory;
}) {
  const [category, setCategory] = useState<ProductCategory | "all">(lockedCategory ?? "all");
  const [filter, setFilter] = useState("all"); // marka
  const [search, setSearch] = useState("");

  // Kategori değiştir + marka filtresini sıfırla (effect'siz, kararlı)
  const pickCategory = (c: ProductCategory | "all") => {
    setCategory(c);
    setFilter("all");
  };

  // Sitede ürünü olan kategoriler (sekmeler yalnızca bunlar için çıkar)
  const availableCategories = useMemo(() => {
    const present = new Set<ProductCategory>();
    initialProducts.forEach((p) => {
      const c = resolveCategory(p);
      if (c) present.add(c);
    });
    return PRODUCT_CATEGORIES.filter((c) => present.has(c.value));
  }, [initialProducts]);

  // Seçili kategoriye göre ürünler (marka şeridi ve grid bunun üstüne kurulur)
  const categoryProducts = useMemo(() => {
    if (category === "all") return initialProducts;
    return initialProducts.filter((p) => resolveCategory(p) === category);
  }, [initialProducts, category]);

  // Marka şeridi: yalnızca seçili kategoride ürünü olan markalar
  const visibleBrands = useMemo(
    () =>
      brands.filter((brand) =>
        categoryProducts.some(
          (p) => p.brandId === brand.id || p.brandId === brand.slug || p.brandId === brand.name
        )
      ),
    [brands, categoryProducts]
  );

  // Marka filtresi seçili kategoride geçerli değilse "Tümü" gibi davran
  const effectiveFilter =
    filter !== "all" && visibleBrands.some((b) => b.id === filter) ? filter : "all";

  const filtered = useMemo(() => {
    let result = categoryProducts;
    if (effectiveFilter !== "all") result = result.filter((p) => p.brandId === effectiveFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.model?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [categoryProducts, effectiveFilter, search]);

  const getBrandName = (brandId: string) => {
    const b = brands.find((br) => br.id === brandId || br.slug === brandId || br.name === brandId);
    return b ? b.name : brandId;
  };

  const activeCatMeta = category !== "all" ? categoryMeta(category) : undefined;

  // ── Marka filtre şeridi: PC'de yön tuşlarıyla yana kaydırma ──
  const stripRef = useRef<HTMLDivElement>(null);
  const [stripOverflow, setStripOverflow] = useState(false);
  const [stripAtStart, setStripAtStart] = useState(true);
  const [stripAtEnd, setStripAtEnd] = useState(false);

  const updateStrip = () => {
    const el = stripRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setStripOverflow(max > 4);
    setStripAtStart(el.scrollLeft <= 2);
    setStripAtEnd(el.scrollLeft >= max - 2);
  };

  const scrollStrip = (dir: number) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(220, el.clientWidth * 0.7), behavior: "smooth" });
  };

  useEffect(() => {
    updateStrip();
    window.addEventListener("resize", updateStrip);
    return () => window.removeEventListener("resize", updateStrip);
  }, [visibleBrands.length]);

  return (
    <>
      <div className="container-premium">

        {/* Header */}
        <div className="mb-12">
          <motion.h1
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6"
          >
            {activeCatMeta ? (
              <>{activeCatMeta.label.split(" ")[0]} <span className="text-white/20 italic">{activeCatMeta.label.split(" ").slice(1).join(" ") || "Koleksiyonu"}</span></>
            ) : (
              <>Koleksiyon <span className="text-white/20 italic">Arşivi</span></>
            )}
          </motion.h1>
          <p className="text-white/40 max-w-xl font-light text-lg">
            {activeCatMeta
              ? `Trend Optik ${activeCatMeta.label} koleksiyonunu markalara göre keşfedin.`
              : "Trend Optik'in tüm seçkin modellerini keşfedin. Lüks ve zarafetin buluştuğu en geniş ürün yelpazesi."}
          </p>
        </div>

        {/* Kategori sekmeleri — kilitli sayfalarda gizli, tek kategori varsa gizli */}
        {!lockedCategory && availableCategories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => pickCategory("all")}
              className={`px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all ${
                category === "all"
                  ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                  : "bg-white/5 text-white/50 hover:text-white border border-white/10"
              }`}
            >
              Tümü
            </button>
            {availableCategories.map((c) => (
              <button
                key={c.value}
                onClick={() => pickCategory(c.value)}
                className={`px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all ${
                  category === c.value
                    ? "bg-[var(--accent-gold)] text-black shadow-[0_0_20px_rgba(201,169,110,0.35)]"
                    : "bg-white/5 text-white/50 hover:text-white border border-white/10"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          {/* Marka filtreleri — PC'de yön tuşlarıyla kaydırılabilir tek sıra */}
          <div className="flex items-center gap-2 w-full md:w-auto md:max-w-[calc(100%-22rem)] min-w-0">
            {stripOverflow && (
              <button
                onClick={() => scrollStrip(-1)}
                disabled={stripAtStart}
                aria-label="Markaları sola kaydır"
                className="hidden md:flex shrink-0 w-9 h-9 rounded-full items-center justify-center bg-white/5 border border-white/10 text-white/70 transition-all duration-300 hover:bg-[var(--accent-gold)] hover:text-black hover:border-[var(--accent-gold)] active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <div
              ref={stripRef}
              onScroll={updateStrip}
              className="flex gap-2 p-1.5 bg-white/5 rounded-full border border-white/10 overflow-x-auto max-w-full scrollbar-hide scroll-smooth"
            >
              <button
                onClick={() => setFilter("all")}
                className={`px-6 py-2.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                  effectiveFilter === "all"
                  ? "bg-[var(--accent-gold)] text-black shadow-[0_0_15px_rgba(201,169,110,0.4)]"
                  : "text-white/40 hover:text-white"
                }`}
              >
                Tümü
              </button>
              {visibleBrands.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => setFilter(brand.id)}
                  className={`px-6 py-2.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                    effectiveFilter === brand.id
                    ? "bg-[var(--accent-gold)] text-black shadow-[0_0_15px_rgba(201,169,110,0.4)]"
                    : "text-white/40 hover:text-white"
                  }`}
                >
                  {brand.name}
                </button>
              ))}
            </div>

            {stripOverflow && (
              <button
                onClick={() => scrollStrip(1)}
                disabled={stripAtEnd}
                aria-label="Markaları sağa kaydır"
                className="hidden md:flex shrink-0 w-9 h-9 rounded-full items-center justify-center bg-white/5 border border-white/10 text-white/70 transition-all duration-300 hover:bg-[var(--accent-gold)] hover:text-black hover:border-[var(--accent-gold)] active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          <div className="relative w-full md:w-80 md:shrink-0 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-[var(--accent-gold)] transition-colors" />
            <input
              type="text"
              placeholder="Model ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-full py-3 pl-12 pr-6 text-white focus:outline-none focus:border-[var(--accent-gold)]/50 transition-all font-light"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 mb-24">
          {filtered.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(idx * 0.05, 0.5) }}
            >
              <PremiumProductCard
                product={product}
                brandName={getBrandName(product.brandId)}
              />
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-40">
            <p className="text-white/20 italic text-xl">Aradığınız kriterlere uygun ürün bulunamadı.</p>
          </div>
        )}
      </div>

      <OrderLookup />
    </>
  );
}
