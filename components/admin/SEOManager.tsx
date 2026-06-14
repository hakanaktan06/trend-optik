"use client";

import { useState } from "react";
import { Search, Info, ExternalLink } from "lucide-react";

/* ── Alan bileşeni (salt okunur, tooltip'li) ────────────────────── */
function Field({
  label,
  tooltip,
  value,
  textarea,
  hint,
}: {
  label: string;
  tooltip: string;
  value: string;
  textarea?: boolean;
  hint?: string;
}) {
  const [tipOpen, setTipOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="text-xs text-white/50 uppercase tracking-widest font-bold">{label}</label>
        <button
          type="button"
          onClick={() => setTipOpen(v => !v)}
          onMouseEnter={() => setTipOpen(true)}
          onMouseLeave={() => setTipOpen(false)}
          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold transition-all shrink-0 ${
            tipOpen
              ? "bg-[var(--accent-gold)]/20 text-[var(--accent-gold)]"
              : "bg-white/10 text-white/40 hover:bg-[var(--accent-gold)]/20 hover:text-[var(--accent-gold)]"
          }`}
          aria-label="Bilgi"
        >
          ?
        </button>
      </div>

      {tipOpen && (
        <p className="mb-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/8 text-[11px] text-white/50 leading-relaxed">
          {tooltip}
        </p>
      )}

      {textarea ? (
        <textarea
          value={value}
          readOnly
          rows={3}
          className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-sm text-white/60 cursor-default resize-none select-all"
        />
      ) : (
        <input
          type="text"
          value={value}
          readOnly
          className="w-full bg-black/20 border border-white/5 rounded-xl p-3 text-sm text-white/60 cursor-default select-all"
        />
      )}
      {hint && <p className="text-[11px] text-white/25 mt-1">{hint}</p>}
    </div>
  );
}

/* ── Ana bileşen ──────────────────────────────────────────────────── */
const DEFAULTS = {
  siteTitle: "Trend Optik Mersin | Optik, Gözlük & Güneş Gözlüğü",
  siteDesc: "Mersin Yenişehir'in premium optik mağazası. Numaralı gözlük, güneş gözlüğü, lens ve göz muayenesi. Ray-Ban, Prada, Gucci, Oakley orijinal ürünler. WhatsApp'tan hemen bilgi alın.",
  businessName: "Trend Optik Mersin",
  street: "Çiftlikköy Mah., Mimar Sinan Cad., Paradise Homes Sitesi, B-Blok No: 24/BB",
  district: "Yenişehir",
  city: "Mersin",
  postalCode: "33150",
  phone: "+905312075818",
  hoursWeekday: "08:30 - 18:30",
  hoursSaturday: "08:30 - 17:30",
  instagram: "https://instagram.com/trendoptikmersin",
  whatsapp: "https://wa.me/905312075818",
  gaId: "G-PVZTDX1VJR",
};

export default function SEOManager() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Search className="w-8 h-8 text-[var(--accent-gold)]" />
        <h2 className="text-xl md:text-3xl font-bold">SEO Bilgileri</h2>
      </div>

      {/* Bilgi kartı */}
      <div className="glass border border-[var(--accent-gold)]/20 rounded-2xl p-5 mb-8 flex gap-3 bg-[var(--accent-gold)]/5">
        <Info className="w-5 h-5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-white mb-1">Bu Bilgiler Nasıl Güncellenir?</p>
          <p className="text-xs text-white/50 leading-relaxed">
            Aşağıdaki bilgiler sitenin Google&apos;a tanıttığı resmi verilerdir. Değiştirilmesi gerekirse
            bunu yapan ekiple iletişime geçin. Yanlış ya da eksik bilgi yerel arama sıralamasını olumsuz etkiler.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Google Gösterimi */}
        <div className="glass p-6 rounded-3xl border border-white/5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--accent-gold)] uppercase tracking-widest mb-4">
            Google&apos;da Görünüm
          </h3>

          <Field
            label="Site Başlığı (Title)"
            tooltip="Google'da ve tarayıcı sekmesinde görünen ana başlık. 50–60 karakter idealdir; içinde 'Mersin' ve 'optik/gözlük' geçmeli. Örn: 'Trend Optik Mersin | Gözlük & Güneş Gözlüğü'."
            value={DEFAULTS.siteTitle}
            hint={`${DEFAULTS.siteTitle.length}/60 karakter`}
          />

          <Field
            label="Site Açıklaması (Description)"
            tooltip="Google sonucunda başlığın altındaki gri yazı. 150–160 karakter olmalı. Tıklamayı artıran, davet eden bir cümle yazın."
            value={DEFAULTS.siteDesc}
            textarea
            hint={`${DEFAULTS.siteDesc.length}/160 karakter`}
          />

          {/* Google önizleme */}
          <div className="border border-white/10 rounded-xl p-4 bg-black/30">
            <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Google Önizleme</p>
            <p className="text-blue-400 text-sm font-medium leading-tight line-clamp-1">{DEFAULTS.siteTitle}</p>
            <p className="text-green-500/70 text-[11px] mt-0.5">trendoptikmersin.com</p>
            <p className="text-white/40 text-xs mt-1 line-clamp-2">{DEFAULTS.siteDesc}</p>
          </div>
        </div>

        {/* İşletme Bilgileri */}
        <div className="glass p-6 rounded-3xl border border-white/5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--accent-gold)] uppercase tracking-widest mb-4">
            İşletme Bilgileri
          </h3>

          <Field
            label="İşletme Adı"
            tooltip="Google'a bildirilen resmi ad. Google Haritalar / İşletme profilinizle birebir aynı olmalı. Farklı yazılırsa yerel aramada sıralamanızı olumsuz etkiler."
            value={DEFAULTS.businessName}
          />

          <Field
            label="Adres"
            tooltip="Yerel aramada ('mersin optik', 'mersin gözlük') çıkmanız için kritik. Google Haritalar'daki adresle aynı yazın; farklı olursa yerel SEO zarar görür."
            value={DEFAULTS.street}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="İlçe"
              tooltip="İlçe adı — yerel aramada kritik. Google Haritalar'daki ile aynı olmalı."
              value={DEFAULTS.district}
            />
            <Field
              label="Posta Kodu"
              tooltip="5 haneli posta kodu. PTT'nin resmi kodu ile aynı olmalı."
              value={DEFAULTS.postalCode}
            />
          </div>

          <Field
            label="Telefon"
            tooltip="Tıklanınca arama başlatan numara. Başında +90 ile yazın. Google Haritalar'daki numara ile aynı olmalı."
            value={DEFAULTS.phone}
          />
        </div>

        {/* Çalışma Saatleri */}
        <div className="glass p-6 rounded-3xl border border-white/5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--accent-gold)] uppercase tracking-widest mb-4">
            Çalışma Saatleri
          </h3>

          <Field
            label="Hafta İçi (Pzt–Cum)"
            tooltip="Google'da 'Açık/Kapalı' bilgisini gösterir ve arama sonuçlarında çalışma saatleri olarak listelenir. Doğru girin; yanlışsa müşteri memnuniyeti düşer."
            value={DEFAULTS.hoursWeekday}
          />

          <Field
            label="Cumartesi"
            tooltip="Cumartesi çalışma saati. Pazar kapalıysa bu alanı doldurup Pazar için alan eklememeniz yeterli."
            value={DEFAULTS.hoursSaturday}
          />
        </div>

        {/* Sosyal Medya & Takip */}
        <div className="glass p-6 rounded-3xl border border-white/5 space-y-5">
          <h3 className="text-sm font-bold text-[var(--accent-gold)] uppercase tracking-widest mb-4">
            Sosyal Medya & Takip
          </h3>

          <Field
            label="Instagram"
            tooltip="Instagram hesabınızın tam adresi. Google'a sosyal profilinizi tanıtır; markanızın doğrulanmasına yardımcı olur. Örn: https://instagram.com/trendoptikmersin"
            value={DEFAULTS.instagram}
          />

          <Field
            label="WhatsApp"
            tooltip="WhatsApp linki. Müşterilerin mobil cihazlardan doğrudan yazmasını sağlar. Örn: https://wa.me/905312075818"
            value={DEFAULTS.whatsapp}
          />

          <Field
            label="Google Analytics ID"
            tooltip="G- ile başlayan ölçüm kimliği. Sitenizi ziyaret eden kişilerin nereden geldiğini, hangi ürünlere baktığını gösterir. Bilmiyorsanız dokunmayın."
            value={DEFAULTS.gaId}
          />
        </div>
      </div>

      {/* Google İşletme Profili hatırlatması */}
      <div className="glass border border-blue-500/20 rounded-2xl p-5 mt-6 flex gap-3 bg-blue-500/5">
        <ExternalLink className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-white mb-1">Google İşletme Profili — Yerel SEO&apos;nun Temeli</p>
          <p className="text-xs text-white/50 leading-relaxed">
            &ldquo;Mersin optik&rdquo; aramalarında haritada çıkmak için
            <a href="https://business.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 mx-1">business.google.com</a>
            adresinden işletmenizi doğrulayın. Kategori olarak <strong className="text-white/70">Gözlükçü / Optician</strong> seçin, tam adres ve çalışma saatlerini girin, fotoğraf ekleyin.
          </p>
        </div>
      </div>
    </div>
  );
}
