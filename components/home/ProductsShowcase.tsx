"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import PremiumProductCard from "@/components/product/PremiumProductCard";
import { Product, Brand, resolveCategory } from "@/lib/firestore-server";
import { PRODUCT_CATEGORIES, ProductCategory } from "@/lib/constants";

const SECTIONS = [
  { key: "vitrin",            label: "Vitrin Koleksiyonu" },
  { key: "ikonik",            label: "İkonik Modeller" },
  { key: "yeni-sezon",        label: "Yeni Sezon" },
  { key: "editor",            label: "Editör Seçkisi" },
  { key: "sinirli-stok",      label: "Sınırlı Stok" },
  { key: "gunes-koleksiyonu", label: "Güneş Koleksiyonu" },
  { key: "optik-koleksiyonu", label: "Optik Koleksiyonu" },
];

// ────────────────────────────────────────────────────────────────────
// Reusable section: mobile carousel (2 per page) + desktop 3-col grid
// ────────────────────────────────────────────────────────────────────
function ShowcaseSection({
  title,
  products,
  getBrandName,
}: {
  title: string;
  products: Product[];
  getBrandName: (id: string) => string;
}) {
  const [page, setPage] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const groups: Product[][] = [];
  for (let i = 0; i < products.length; i += 2) {
    groups.push(products.slice(i, i + 2));
  }
  const totalPages = groups.length;

  const goTo = (p: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: p * el.clientWidth, behavior: "smooth" });
    setPage(p);
  };

  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const p = Math.round(el.scrollLeft / el.clientWidth);
    setPage(Math.max(0, Math.min(p, totalPages - 1)));
  };

  useEffect(() => {
    if (autoRef.current) clearInterval(autoRef.current);
    if (totalPages <= 1) return;
    autoRef.current = setInterval(() => {
      setPage(prev => {
        const next = (prev + 1) % totalPages;
        const el = carouselRef.current;
        if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
        return next;
      });
    }, 30000);
    return () => { if (autoRef.current) clearInterval(autoRef.current); };
  }, [totalPages]);

  // ── Desktop carousel (side arrows + 30s auto-advance) ──
  const deskRef = useRef<HTMLDivElement>(null);
  const deskAutoRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [deskOverflow, setDeskOverflow] = useState(false);
  const [deskAtStart, setDeskAtStart] = useState(true);
  const [deskAtEnd, setDeskAtEnd] = useState(false);

  const deskStepAmount = (el: HTMLDivElement) => {
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return first ? first.offsetWidth + gap : el.clientWidth;
  };

  const stepDesktop = (dir: number) => {
    const el = deskRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * deskStepAmount(el), behavior: "smooth" });
  };

  const updateDesk = () => {
    const el = deskRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setDeskOverflow(maxScroll > 4);
    setDeskAtStart(el.scrollLeft <= 2);
    setDeskAtEnd(el.scrollLeft >= maxScroll - 2);
  };

  useEffect(() => {
    updateDesk();
    window.addEventListener("resize", updateDesk);
    return () => window.removeEventListener("resize", updateDesk);
  }, [products.length]);

  useEffect(() => {
    if (deskAutoRef.current) clearInterval(deskAutoRef.current);
    deskAutoRef.current = setInterval(() => {
      const el = deskRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) return;
      if (el.scrollLeft >= maxScroll - 2) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: deskStepAmount(el), behavior: "smooth" });
      }
    }, 30000);
    return () => { if (deskAutoRef.current) clearInterval(deskAutoRef.current); };
  }, [products.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
    >
      {/* Section heading */}
      <div className="mb-5">
        <h3 className="text-lg md:text-2xl font-bold text-white tracking-tight">{title}</h3>
        <div className="h-[2px] w-10 bg-[var(--accent-gold)] mt-2 rounded-full" />
      </div>

      {/* Mobile: 2-card carousel */}
      <div className="md:hidden">
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory"
        >
          {groups.map((group, gi) => (
            <div key={gi} className="flex gap-3 w-full flex-shrink-0 snap-start">
              {group.map(product => (
                <div key={product.id} className="flex-1 min-w-0">
                  <PremiumProductCard product={product} brandName={getBrandName(product.brandId)} />
                </div>
              ))}
              {group.length === 1 && <div className="flex-1" />}
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-1.5 mt-4">
            {groups.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === page ? "w-5 bg-[var(--accent-gold)]" : "w-1.5 bg-white/25 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: arrow-navigated carousel (3 per view, 4 on xl) */}
      <div className="hidden md:block relative">
        {deskOverflow && (
          <>
            <button
              onClick={() => stepDesktop(-1)}
              disabled={deskAtStart}
              aria-label="Önceki ürünler"
              className="absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 text-white shadow-lg shadow-black/40 transition-all duration-300 hover:bg-[var(--accent-gold)] hover:text-black hover:border-[var(--accent-gold)] hover:scale-105 active:scale-95 disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => stepDesktop(1)}
              disabled={deskAtEnd}
              aria-label="Sonraki ürünler"
              className="absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 text-white shadow-lg shadow-black/40 transition-all duration-300 hover:bg-[var(--accent-gold)] hover:text-black hover:border-[var(--accent-gold)] hover:scale-105 active:scale-95 disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <div
          ref={deskRef}
          onScroll={updateDesk}
          className="flex gap-6 lg:gap-8 overflow-x-auto scrollbar-hide snap-x snap-mandatory"
        >
          {products.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: Math.min(idx, 5) * 0.06 }}
              className="snap-start shrink-0 w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4rem)/3)] xl:w-[calc((100%-6rem)/4)]"
            >
              <PremiumProductCard product={product} brandName={getBrandName(product.brandId)} />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Main component
// ────────────────────────────────────────────────────────────────────
export default function ProductsShowcase({
  initialProducts = [],
  brands = [],
}: {
  initialProducts?: Product[];
  brands?: Brand[];
}) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [activeBrand, setActiveBrand] = useState<string>("all");

  // Sitede yayında ürünü olan kategoriler (geçiş yalnızca bunlar için çıkar)
  const availableCategories = PRODUCT_CATEGORIES.filter(c =>
    initialProducts.some(p => resolveCategory(p) === c.value)
  );

  // Önce kategori süzgeci
  const categoryFiltered = activeCategory === "all"
    ? initialProducts
    : initialProducts.filter(p => resolveCategory(p) === activeCategory);

  // Marka çipleri: seçili kategoride ürünü olan markalar
  const brandsWithProducts = brands.filter(brand =>
    categoryFiltered.some(p => p.brandId === brand.id || p.brandId === brand.slug || p.brandId === brand.name)
  );

  // Kategori değiştir + marka filtresini sıfırla (effect'siz, kararlı)
  const pickCategory = (c: ProductCategory | "all") => {
    setActiveCategory(c);
    setActiveBrand("all");
  };

  // Marka filtresi seçili kategoride geçerli değilse "Tümü" gibi davran
  const effectiveBrand =
    activeBrand !== "all" && brandsWithProducts.some(b => b.id === activeBrand) ? activeBrand : "all";

  const filtered = effectiveBrand === "all"
    ? categoryFiltered
    : categoryFiltered.filter(p => p.brandId === effectiveBrand);

  const getBrandName = (brandId: string) => {
    const b = brands.find(br => br.id === brandId || br.slug === brandId || br.name === brandId);
    return b ? b.name : brandId;
  };

  // Products for each named section
  const sectionProducts = SECTIONS.map(s => ({
    ...s,
    products: filtered.filter(p => {
      if (s.key === "vitrin") return p.showcase === "vitrin" || (!p.showcase && p.isFeatured);
      return p.showcase === s.key;
    }),
  }));

  // Products not assigned to any section
  const otherProducts = filtered.filter(p => !p.showcase && !p.isFeatured && p.status === "published");

  const hasAnything = sectionProducts.some(s => s.products.length > 0) || otherProducts.length > 0;

  return (
    <section id="koleksiyon" className="py-16 md:py-24 bg-[#050505] relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-[var(--accent-gold)]/5 blur-[150px] rounded-[100%] pointer-events-none" />

      <div className="container-premium relative z-10 px-4 md:px-6">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-[var(--accent-gold)] text-[11px] tracking-[0.5em] uppercase mb-6 block font-bold">
              Trend Optik Exclusive
            </span>
            <h2 className="text-3xl md:text-5xl lg:text-7xl font-bold tracking-tighter text-white">
              Vitrin <span className="font-playfair italic text-white/50">Koleksiyonu</span>
            </h2>
            <p className="text-white/40 mt-6 max-w-2xl mx-auto font-light leading-relaxed">
              En seçkin markaların özenle seçilmiş ikonik modellerini keşfedin. Trend Optik Mersin güvencesiyle stilinizi yeniden tanımlayın.
            </p>
          </motion.div>
        </div>

        {/* Category Toggle — Güneş / Optik / Lens (yalnızca ürünü olanlar) */}
        {availableCategories.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="flex justify-center gap-2 mb-8 flex-wrap"
          >
            <button
              onClick={() => pickCategory("all")}
              className={`px-6 py-3 rounded-2xl text-[11px] font-bold tracking-[0.2em] uppercase transition-all ${
                activeCategory === "all"
                  ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                  : "bg-white/5 text-white/50 hover:text-white border border-white/10"
              }`}
            >
              Tümü
            </button>
            {availableCategories.map(c => (
              <button
                key={c.value}
                onClick={() => pickCategory(c.value)}
                className={`px-6 py-3 rounded-2xl text-[11px] font-bold tracking-[0.2em] uppercase transition-all ${
                  activeCategory === c.value
                    ? "bg-[var(--accent-gold)] text-black shadow-[0_0_20px_rgba(201,169,110,0.35)]"
                    : "bg-white/5 text-white/50 hover:text-white border border-white/10"
                }`}
              >
                {c.label}
              </button>
            ))}
          </motion.div>
        )}

        {/* Brand Filter Chips */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex gap-3 overflow-x-auto pb-4 mb-12 scrollbar-hide snap-x snap-mandatory px-4 md:px-0 md:justify-center md:flex-wrap max-w-4xl mx-auto"
        >
          <button
            onClick={() => setActiveBrand("all")}
            className={`snap-center flex-shrink-0 px-5 py-2.5 min-h-[44px] rounded-full text-[10px] font-bold tracking-[0.2em] uppercase whitespace-nowrap transition-all ${
              effectiveBrand === "all"
                ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5"
            }`}
          >
            Tüm Modeller
          </button>
          {brandsWithProducts.map(brand => (
            <button
              key={brand.id}
              onClick={() => setActiveBrand(brand.id)}
              className={`snap-center flex-shrink-0 px-5 py-2.5 min-h-[44px] rounded-full text-[10px] font-bold tracking-[0.2em] uppercase whitespace-nowrap transition-all ${
                effectiveBrand === brand.id
                  ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5"
              }`}
            >
              {brand.name}
            </button>
          ))}
        </motion.div>

        {hasAnything ? (
          <div className="space-y-16 md:space-y-20">

            {/* Named sections */}
            {sectionProducts.map(s =>
              s.products.length > 0 ? (
                <ShowcaseSection
                  key={s.key}
                  title={s.label}
                  products={s.products}
                  getBrandName={getBrandName}
                />
              ) : null
            )}

            {/* Other products without a section */}
            {otherProducts.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="mb-8 flex items-center gap-4">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-white/30 text-[10px] tracking-[0.4em] uppercase font-bold shrink-0">Tüm Koleksiyon</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8">
                  {otherProducts.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.55, delay: idx * 0.05 }}
                      className="focus-reveal"
                    >
                      <PremiumProductCard product={product} brandName={getBrandName(product.brandId)} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Tüm Ürünler link */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full font-medium transition-all hover:-translate-y-1"
              >
                Tüm Ürünler <ArrowRight size={18} />
              </Link>
            </motion.div>
          </div>
        ) : (
          <div className="text-center py-20 px-6 border border-dashed border-white/10 rounded-3xl mx-auto max-w-2xl glass">
            <p className="text-white/40 font-light mb-6">
              Vitrin yakında yeni modellerle dolacak — WhatsApp&apos;tan sorabilirsiniz.
            </p>
            <a
              href="https://wa.me/905312075818?text=Merhaba,%20yeni%20modeller%20hakkında%20bilgi%20almak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--accent-gold-light)] to-[var(--accent-gold)] text-black font-bold rounded-full transition-transform hover:scale-105"
            >
              WhatsApp&apos;tan Sorun
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
