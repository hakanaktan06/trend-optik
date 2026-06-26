"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Plus, Trash2, Pencil, Loader2, Award, Upload, Info, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { PRODUCT_CATEGORIES, CATEGORY_VALUES, categoryMeta, isProductCategory, ProductCategory } from "@/lib/constants";

interface Brand {
  id: string;
  name: string;
  slug: string;
  order: number;
  logoUrl: string;
  logoBg: string;
  categories?: ProductCategory[];
}

interface BrandProduct {
  brandId: string;
  category?: ProductCategory | null;
  type?: string | null;
  status?: string;
}

const resolveProdCat = (p: BrandProduct): ProductCategory | null => {
  if (isProductCategory(p.category)) return p.category;
  if (p.type === "gunes") return "gunes";
  if (p.type === "optik") return "optik";
  return null;
};

const BG_PRESETS = [
  { label: "Arka Plansız", value: "", style: "bg-transparent border-2 border-dashed border-white/30" },
  { label: "Beyaz",        value: "#ffffff", style: "bg-white" },
  { label: "Açık Gri",    value: "#f3f4f6", style: "bg-[#f3f4f6]" },
  { label: "Siyah",       value: "#000000", style: "bg-black border border-white/10" },
  { label: "Koyu Lacivert",value: "#0f172a", style: "bg-[#0f172a] border border-white/10" },
];

export default function BrandManager() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState<string | null>(null);
  const [bName, setBName] = useState("");
  const [bSlug, setBSlug] = useState("");
  const [bOrder, setBOrder] = useState<number>(999);
  const [bLogoUrl, setBLogoUrl] = useState("");
  const [bLogoBg, setBLogoBg] = useState("");
  const [bCategories, setBCategories] = useState<ProductCategory[]>([]);
  const [customBg, setCustomBg] = useState("#ffffff");
  const [products, setProducts] = useState<BrandProduct[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => { loadBrands(); loadProducts(); }, []);

  const loadBrands = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "brands"), orderBy("order", "asc"));
      const snap = await getDocs(q);
      const data: any[] = [];
      snap.forEach((d) => data.push({ id: d.id, ...d.data() }));
      setBrands(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadProducts = async () => {
    try {
      const snap = await getDocs(collection(db, "products"));
      const data: BrandProduct[] = [];
      snap.forEach((d) => {
        const p = d.data();
        data.push({ brandId: p.brandId || p.brand || "", category: p.category, type: p.type, status: p.status });
      });
      setProducts(data);
    } catch (e) { console.error(e); }
  };

  // Markanın ürünlerinden türetilen kategoriler (panelde elle seçim yoksa kullanılır)
  const derivedCats = (b: Brand): ProductCategory[] => {
    const present = new Set<ProductCategory>();
    products.forEach((p) => {
      if (p.status === "draft") return;
      if (p.brandId !== b.id && p.brandId !== b.slug && p.brandId !== b.name) return;
      const c = resolveProdCat(p);
      if (c) present.add(c);
    });
    return CATEGORY_VALUES.filter((c) => present.has(c));
  };

  // Markanın gösterilecek etkin kategorileri (elle seçim > türetme)
  const effectiveCats = (b: Brand): { cats: ProductCategory[]; auto: boolean } => {
    if (b.categories && b.categories.length > 0) return { cats: b.categories, auto: false };
    return { cats: derivedCats(b), auto: true };
  };

  const generateSlug = (name: string) =>
    name.toLowerCase()
      .replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s')
      .replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c')
      .replace(/[^a-z0-9]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setBName(v);
    if (!editId) setBSlug(generateSlug(v));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const tid = toast.loading("Logo yükleniyor...");
    try {
      const signRes = await fetch("/api/cloudinary-sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "trendoptik/brands" })
      });
      const signData = await signRes.json();
      if (signData.error) throw new Error(signData.error);

      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", signData.apiKey);
      fd.append("timestamp", signData.timestamp);
      fd.append("signature", signData.signature);
      fd.append("folder", signData.folder);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`, { method: "POST", body: fd });
      const data = await res.json();
      if (!data.secure_url) throw new Error(data.error?.message || "Yükleme başarısız");
      setBLogoUrl(data.secure_url);
      toast.success("Logo yüklendi.", { id: tid });
    } catch (err: any) {
      toast.error(`Hata: ${err.message}`, { id: tid });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const resetForm = () => {
    setEditId(null); setBName(""); setBSlug(""); setBOrder(999);
    setBLogoUrl(""); setBLogoBg(""); setBCategories([]); setCustomBg("#ffffff");
  };

  const toggleCategory = (c: ProductCategory) => {
    setBCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSave = async () => {
    if (!bName || !bSlug) { toast.error("Marka adı ve slug zorunludur."); return; }
    if (bCategories.length === 0) { toast.error("En az bir kategori seçin (Güneş / Optik / Lens)."); return; }
    setIsSaving(true);
    try {
      const payload = { name: bName, slug: bSlug, order: bOrder, logoUrl: bLogoUrl, logoBg: bLogoBg, categories: bCategories, updatedAt: serverTimestamp() };
      if (editId) {
        await updateDoc(doc(db, "brands", editId), payload);
      } else {
        await addDoc(collection(db, "brands"), { ...payload, createdAt: serverTimestamp() });
      }
      resetForm();
      loadBrands();
      toast.success(editId ? "Marka güncellendi." : "Yeni marka eklendi.");
    } catch (e: any) {
      toast.error(`Kayıt hatası: ${e?.message || JSON.stringify(e)}`);
    } finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <span className="font-bold text-sm">Marka kalıcı olarak silinecek, onaylıyor musunuz? Ürünleri etkileyebilir.</span>
        <div className="flex gap-2">
          <button onClick={async () => { toast.dismiss(t.id); await deleteDoc(doc(db, "brands", id)); loadBrands(); toast.success("Marka silindi."); }} className="px-3 py-1 bg-red-500/20 text-red-400 rounded hover:bg-red-500/40">Evet, Sil</button>
          <button onClick={() => toast.dismiss(t.id)} className="px-3 py-1 bg-white/10 text-white rounded">İptal</button>
        </div>
      </div>
    ), { duration: Infinity, id: 'delete-confirm' });
  };

  const seedDefaultBrands = async () => {
    setIsSeeding(true);
    const defaultBrands = [
      "Ray-Ban","Oakley","Persol","Prada","Versace","Vogue Eyewear",
      "Dolce & Gabbana","Burberry","Michael Kors","Tiffany & Co.",
      "Bvlgari","Chanel","Giorgio Armani","Emporio Armani",
      "Ralph Lauren","Miu Miu","Carrera","Gucci","Tom Ford"
    ];
    try {
      const { writeBatch } = await import("firebase/firestore");
      const batch = writeBatch(db);
      const q = query(collection(db, "brands"));
      const snap = await getDocs(q);
      const existingSlugs = new Set<string>();
      snap.forEach(d => existingSlugs.add(d.data().slug));
      let addedCount = 0;
      let order = brands.length > 0 ? Math.max(...brands.map(b => b.order)) + 1 : 1;
      for (const b of defaultBrands) {
        const slug = generateSlug(b);
        if (!existingSlugs.has(slug)) {
          const ref = doc(collection(db, "brands"));
          batch.set(ref, { name: b, slug, order: order++, logoUrl: "", logoBg: "", createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
          addedCount++;
        }
      }
      if (addedCount > 0) { await batch.commit(); toast.success(`${addedCount} adet marka yüklendi.`); loadBrands(); }
      else toast.success("Tüm varsayılan markalar zaten yüklü.");
    } catch (e: any) { toast.error(`Markalar yüklenemedi: ${e.message}`); }
    finally { setIsSeeding(false); }
  };

  const handleEdit = (b: Brand) => {
    setEditId(b.id); setBName(b.name); setBSlug(b.slug);
    setBOrder(b.order); setBLogoUrl(b.logoUrl || ""); setBLogoBg(b.logoBg || "");
    // Mevcut kategoriler dolu gelsin ki düzenlerken eski kategori bozulmasın
    setBCategories(effectiveCats(b).cats);
    if (b.logoBg && !BG_PRESETS.find(p => p.value === b.logoBg)) setCustomBg(b.logoBg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isCustomBg = bLogoBg !== "" && !BG_PRESETS.find(p => p.value === bLogoBg);
  const previewBg = bLogoBg || "transparent";

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <Award className="w-8 h-8 text-[var(--accent-gold)]" />
        <h2 className="text-xl md:text-3xl font-bold">Markalar</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* FORM */}
        <div className="lg:col-span-1">
          <div className="glass p-5 md:p-6 rounded-3xl lg:sticky lg:top-6">
            <h3 className="text-xl font-bold text-[var(--accent-gold)] mb-6 flex items-center gap-2">
              {editId ? <Pencil className="w-5 h-5"/> : <Plus className="w-5 h-5"/>}
              {editId ? "Marka Düzenle" : "Yeni Marka Ekle"}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-1">Marka Adı</label>
                <input type="text" value={bName} onChange={handleNameChange} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[var(--accent-gold)]/50 transition-colors" placeholder="Ray-Ban" />
              </div>
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-1">Slug (URL)</label>
                <input type="text" value={bSlug} onChange={e => setBSlug(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[var(--accent-gold)]/50 transition-colors" placeholder="ray-ban" />
              </div>

              {/* Kategoriler — markanın hangi kategoride görüneceği */}
              <div>
                <label className="block text-xs text-[var(--accent-gold)]/80 uppercase tracking-widest mb-2 font-bold">Kategoriler *</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRODUCT_CATEGORIES.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => toggleCategory(c.value)}
                      className={`py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border ${
                        bCategories.includes(c.value)
                          ? "bg-[var(--accent-gold)] text-black border-[var(--accent-gold)] shadow-[0_0_15px_rgba(201,169,110,0.3)]"
                          : "bg-black/40 text-white/60 border-white/10 hover:border-[var(--accent-gold)]/40 hover:text-white"
                      }`}
                    >
                      {c.short}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-white/40 mt-1.5 leading-relaxed">
                  Marka yalnızca seçtiğin kategorilerde görünür. Aynı markayı birden çok kategori için
                  seçebilirsin; her kategoride ayrı çalışır.
                </p>
              </div>

              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-1">Sıralama</label>
                <input type="number" value={bOrder} onChange={e => setBOrder(parseInt(e.target.value)||0)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[var(--accent-gold)]/50 transition-colors" />
                <p className="text-[10px] text-white/40 mt-1">Sitede gösterim sırası (küçük sayı önce çıkar).</p>
              </div>

              {/* Logo Upload */}
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-1">Logo (İsteğe Bağlı)</label>

                {/* Bilgi notu 1 — Logo boyutu */}
                <div className="flex gap-2 p-3 rounded-xl bg-[var(--accent-gold)]/5 border border-[var(--accent-gold)]/15 mb-2">
                  <Info className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
                  <p className="text-[10px] text-white/50 leading-relaxed">
                    En iyi görünüm için <span className="text-white/70 font-semibold">800×800 piksel, kare, PNG</span> formatında yükleyin. Marka sayfasında 128×128'lik kutucuk içinde gösterilir. Dikdörtgen logolar da kabul edilir, boşluk bırakarak sığdırılır.
                  </p>
                </div>

                <label className={`flex items-center justify-center gap-2 w-full p-3 rounded-xl border border-dashed border-white/20 text-sm text-white/50 cursor-pointer hover:border-[var(--accent-gold)]/40 transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {isUploading ? "Yükleniyor..." : "Logo Yükle"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
                </label>

                {bLogoUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={bLogoUrl} alt="logo" className="h-8 rounded object-contain p-1" style={{ background: previewBg }} />
                    <button onClick={() => setBLogoUrl("")} className="text-xs text-red-400 hover:text-red-300">Kaldır</button>
                  </div>
                )}
                <input type="text" value={bLogoUrl} onChange={e => setBLogoUrl(e.target.value)} className="w-full mt-2 bg-black/40 border border-white/10 rounded-xl p-2.5 text-white/60 text-xs focus:outline-none focus:border-[var(--accent-gold)]/50 transition-colors" placeholder="veya URL girin: https://..." />
              </div>

              {/* Logo Arka Plan Rengi */}
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-1">Logo Arka Plan Rengi</label>

                {/* Bilgi notu 2 — Arka plan */}
                <div className="flex gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 mb-3">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-white/50 leading-relaxed">
                    Bu seçim yalnızca <span className="text-white/70 font-semibold">şeffaf (transparan arka planlı) logolarda</span> görsel etki yaratır. Arka planı olan bir logo yüklerseniz bu seçenek etkisiz olur — logo kendi arka planıyla gelir.
                  </p>
                </div>

                {/* Preset renk seçicisi */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {BG_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setBLogoBg(preset.value)}
                      title={preset.label}
                      className={`w-8 h-8 rounded-full transition-all ${preset.style} ${
                        bLogoBg === preset.value && !isCustomBg
                          ? 'ring-2 ring-offset-2 ring-offset-black ring-[var(--accent-gold)] scale-110'
                          : 'hover:scale-105'
                      }`}
                    />
                  ))}

                  {/* Özel renk butonu */}
                  <div className="relative">
                    <button
                      type="button"
                      title="Özel Renk"
                      onClick={() => { setBLogoBg(customBg); }}
                      className={`w-8 h-8 rounded-full overflow-hidden border border-white/20 transition-all hover:scale-105 ${
                        isCustomBg ? 'ring-2 ring-offset-2 ring-offset-black ring-[var(--accent-gold)] scale-110' : ''
                      }`}
                      style={{ background: `conic-gradient(red, yellow, lime, cyan, blue, magenta, red)` }}
                    />
                    <input
                      type="color"
                      value={customBg}
                      onChange={e => { setCustomBg(e.target.value); setBLogoBg(e.target.value); }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      title="Özel renk seç"
                    />
                  </div>
                </div>

                {/* Seçilen arka plan etiketi */}
                <p className="text-[10px] text-white/35">
                  Seçili: {bLogoBg === "" ? "Arka Plansız" : BG_PRESETS.find(p => p.value === bLogoBg)?.label || bLogoBg}
                </p>

                {/* Önizleme */}
                {bLogoUrl && (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-[10px] text-white/30 uppercase tracking-widest">Önizleme</span>
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center p-2 border border-white/10" style={{ background: previewBg }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={bLogoUrl} alt="önizleme" className="w-full h-full object-contain" />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button onClick={handleSave} disabled={isSaving} className="w-full py-3 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-light)] text-black font-bold rounded-xl transition-colors flex justify-center items-center gap-2">
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editId ? "Değişiklikleri Kaydet" : "Markayı Kaydet"}
                </button>
                {editId && (
                  <button onClick={resetForm} className="w-full py-3 mt-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-colors text-sm">İptal Et</button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* LIST */}
        <div className="lg:col-span-2">
          <div className="glass rounded-3xl p-6 min-h-[500px]">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex justify-center py-20 text-[var(--accent-gold)]"><Loader2 className="w-8 h-8 animate-spin" /></div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-white/50 text-xs uppercase tracking-widest">
                      <th className="p-3">Sıra</th>
                      <th className="p-3">Logo</th>
                      <th className="p-3">Marka Adı</th>
                      <th className="p-3">Kategoriler</th>
                      <th className="p-3">Slug</th>
                      <th className="p-3 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brands.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center p-8 text-white/30">
                          <p className="mb-4">Henüz marka eklenmemiş.</p>
                          <button onClick={seedDefaultBrands} disabled={isSeeding} className="px-6 py-2 bg-[var(--accent-gold)]/20 hover:bg-[var(--accent-gold)]/40 text-[var(--accent-gold)] rounded-xl transition-colors inline-flex items-center gap-2">
                            {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                            Varsayılan Markaları (19 adet) Yükle
                          </button>
                        </td>
                      </tr>
                    ) : (
                      brands.map((b) => (
                        <tr key={b.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-3 font-medium text-white/50">{b.order}</td>
                          <td className="p-3">
                            {b.logoUrl ? (
                              <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center p-1" style={{ background: b.logoBg || "#ffffff" }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={b.logoUrl} alt={b.name} className="w-full h-full object-contain" />
                              </div>
                            ) : (
                              <span className="text-white/20 text-xs">—</span>
                            )}
                          </td>
                          <td className="p-3 font-bold">{b.name}</td>
                          <td className="p-3">
                            {(() => {
                              const { cats, auto } = effectiveCats(b);
                              if (cats.length === 0) {
                                return <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-bold">Seçilmedi</span>;
                              }
                              return (
                                <div className="flex items-center gap-1 flex-wrap">
                                  {cats.map((c) => (
                                    <span key={c} className="px-2 py-0.5 rounded-md text-[9px] uppercase tracking-widest font-bold bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] border border-[var(--accent-gold)]/20">
                                      {categoryMeta(c)?.short}
                                    </span>
                                  ))}
                                  {auto && <span className="text-[9px] text-white/30 lowercase tracking-normal">(oto)</span>}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="p-3 text-white/50 text-sm">{b.slug}</td>
                          <td className="p-3 text-right space-x-2 whitespace-nowrap">
                            <button onClick={() => handleEdit(b)} className="p-2 bg-blue-500/20 hover:bg-blue-500/40 rounded-lg text-blue-400 transition-colors" title="Düzenle"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(b.id)} className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-red-400 transition-colors" title="Sil"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
