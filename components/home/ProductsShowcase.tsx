"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import PremiumProductCard from "@/components/product/PremiumProductCard";
import { Product, Brand } from "@/lib/firestore-server";

export default function ProductsShowcase({ initialProducts = [], brands = [] }: { initialProducts?: Product[], brands?: Brand[] }) {
  const [activeBrand, setActiveBrand] = useState<string>("all");
  const [vitrinPage, setVitrinPage] = useState(0);
  const vitrinCarouselRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const brandsWithProducts = brands.filter(brand =>
    initialProducts.some(p => p.brandId === brand.id || p.brandId === brand.slug || p.brandId === brand.name)
  );

  const filtered = activeBrand === "all"
    ? initialProducts
    : initialProducts.filter(p => p.brandId === activeBrand);

  const vitrinProducts = filtered.filter(p => p.isFeatured);
  const otherProducts = filtered.filter(p => !p.isFeatured);

  // Group vitrin products into pairs for mobile carousel
  const vitrinGroups: Product[][] = [];
  for (let i = 0; i < vitrinProducts.length; i += 2) {
    vitrinGroups.push(vitrinProducts.slice(i, i + 2));
  }
  const totalVitrinPages = vitrinGroups.length;

  const getBrandName = (brandId: string) => {
    const b = brands.find(br => br.id === brandId || br.slug === brandId || br.name === brandId);
    return b ? b.name : brandId;
  };

  const goToVitrinPage = (page: number) => {
    const el = vitrinCarouselRef.current;
    if (!el) return;
    el.scrollTo({ left: page * el.clientWidth, behavior: "smooth" });
    setVitrinPage(page);
  };

  const handleVitrinScroll = () => {
    const el = vitrinCarouselRef.current;
    if (!el) return;
    const page = Math.round(el.scrollLeft / el.clientWidth);
    setVitrinPage(Math.max(0, Math.min(page, totalVitrinPages - 1)));
  };

  // Reset carousel when brand filter changes
  useEffect(() => {
    setVitrinPage(0);
    if (vitrinCarouselRef.current) vitrinCarouselRef.current.scrollLeft = 0;
  }, [activeBrand]);

  // Auto-scroll every 30 seconds
  useEffect(() => {
    if (autoScrollRef.current) clearInterval(autoScrollRef.current);
    if (totalVitrinPages <= 1) return;
    autoScrollRef.current = setInterval(() => {
      setVitrinPage(p => {
        const next = (p + 1) % totalVitrinPages;
        const el = vitrinCarouselRef.current;
        if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
        return next;
      });
    }, 30000);
    return () => { if (autoScrollRef.current) clearInterval(autoScrollRef.current); };
  }, [totalVitrinPages, activeBrand]);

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
              activeBrand === "all"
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
                activeBrand === brand.id
                  ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5"
              }`}
            >
              {brand.name}
            </button>
          ))}
        </motion.div>

        {filtered.length > 0 ? (
          <>
            {/* Vitrin Ürünleri */}
            {vitrinProducts.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                {/* Mobile: swipeable carousel, 2 cards per page */}
                <div className="md:hidden">
                  <div
                    ref={vitrinCarouselRef}
                    onScroll={handleVitrinScroll}
                    className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory"
                  >
                    {vitrinGroups.map((group, groupIdx) => (
                      <div key={groupIdx} className="flex gap-3 w-full flex-shrink-0 snap-start">
                        {group.map(product => (
                          <div key={product.id} className="flex-1 min-w-0">
                            <PremiumProductCard
                              product={product}
                              brandName={getBrandName(product.brandId)}
                            />
                          </div>
                        ))}
                        {group.length === 1 && <div className="flex-1" />}
                      </div>
                    ))}
                  </div>

                  {/* Dot indicators */}
                  {totalVitrinPages > 1 && (
                    <div className="flex justify-center gap-1.5 mt-5">
                      {vitrinGroups.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => goToVitrinPage(i)}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === vitrinPage
                              ? "w-5 bg-[var(--accent-gold)]"
                              : "w-1.5 bg-white/25 hover:bg-white/40"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Desktop: 3-column grid */}
                <div className="hidden md:grid md:grid-cols-3 gap-6 lg:gap-8">
                  {vitrinProducts.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: idx * 0.08 }}
                    >
                      <PremiumProductCard
                        product={product}
                        brandName={getBrandName(product.brandId)}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Tüm Koleksiyon — vitrin olmayan ürünler */}
            {otherProducts.length > 0 && (
              <>
                <div className="mt-20 mb-10 flex items-center gap-4">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-white/30 text-[10px] tracking-[0.4em] uppercase font-bold shrink-0">
                    {vitrinProducts.length > 0 ? "Tüm Koleksiyon" : "Koleksiyon"}
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8"
                >
                  {otherProducts.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: idx * 0.08 }}
                      className="focus-reveal"
                    >
                      <PremiumProductCard
                        product={product}
                        brandName={getBrandName(product.brandId)}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              </>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-16 text-center"
            >
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full font-medium transition-all hover:-translate-y-1"
              >
                Tüm Ürünler <ArrowRight size={18} />
              </Link>
            </motion.div>
          </>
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
