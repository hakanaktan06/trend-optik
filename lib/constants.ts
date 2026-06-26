// ============================================
// ÜRÜN KATEGORİLERİ — tek kaynak (single source of truth)
// Güneş / Optik / Lens ayrımı tüm site ve panelde buradan beslenir.
// ============================================

export type ProductCategory = "gunes" | "optik" | "lens";

export interface CategoryMeta {
  value: ProductCategory;
  label: string; // Tam etiket (form, başlık)
  short: string; // Kısa etiket (sekme/çip)
  slug: string;  // URL segmenti
  href: string;  // Tam yol
}

export const PRODUCT_CATEGORIES: CategoryMeta[] = [
  { value: "gunes", label: "Güneş Gözlüğü",            short: "Güneş", slug: "gunes-gozlugu", href: "/gunes-gozlugu" },
  { value: "optik", label: "Optik (Numaralı Gözlük)",  short: "Optik", slug: "optik",         href: "/optik" },
  { value: "lens",  label: "Lens",                      short: "Lens",  slug: "kontakt-lens",  href: "/kontakt-lens" },
];

export const CATEGORY_VALUES: ProductCategory[] = PRODUCT_CATEGORIES.map((c) => c.value);

export const categoryMeta = (value?: string | null): CategoryMeta | undefined =>
  PRODUCT_CATEGORIES.find((c) => c.value === value);

export const isProductCategory = (value?: string | null): value is ProductCategory =>
  !!value && (CATEGORY_VALUES as string[]).includes(value);

export const faqs = [
  {
    question: "Mersin'de göz muayenesi yapıyor musunuz?",
    answer: "Mağazamızda modern cihazlarla detaylı ölçüm ve gözlük numarası tespiti yapıyoruz. Resmi göz muayenesi için anlaşmalı olduğumuz hekimlere yönlendirme sağlıyoruz."
  },
  {
    question: "Hangi güneş gözlüğü ve çerçeve markaları var?",
    answer: "Trend Optik Mersin'de Ray-Ban, Prada, Gucci, Oakley, Tom Ford, Persol ve Vogue gibi dünyaca ünlü markaların %100 orijinal, garantili ürünlerini bulabilirsiniz."
  },
  {
    question: "Online sipariş alıyor musunuz?",
    answer: "Mersin dışına da hizmet veriyoruz! Beğendiğiniz modelleri WhatsApp üzerinden sorgulayabilir, güvenli ödeme ile aynı gün kargo hizmetimizden faydalanabilirsiniz."
  },
  {
    question: "Mağazanız tam olarak nerede?",
    answer: "Mersin Yenişehir'deyiz. Çiftlikköy Mah., Mimar Sinan Cad., Paradise Homes Sitesi, B-Blok No: 24/BB adresinde hizmet vermekteyiz."
  },
  {
    question: "Çalışma saatleriniz nedir?",
    answer: "Hafta içi Pazartesi - Cuma günleri 08:30 - 18:30, Cumartesi günleri ise 08:30 - 17:30 saatleri arasında açığız. Pazar günleri kapalıyız."
  }
];
