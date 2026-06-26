// ============================================
// TREND OPTİK — Server-Side Firestore SDK
// ============================================
// Bu dosya SADECE server-side componentlerde (page.tsx, layout.tsx, route.ts vb.) 
// Firestore verilerini çekmek için kullanılmalıdır. 
// Veriler REST API üzerinden public olarak okunur. Admin SDK veya auth gerektirmez.

import { ProductCategory, CATEGORY_VALUES, isProductCategory } from "./constants";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  order: number;
  logoUrl?: string;
  logoBg?: string;
  // Markanın ait olduğu kategoriler (Güneş/Optik/Lens). Boşsa ürünlerinden türetilir.
  categories?: ProductCategory[];
  createdAt?: any;
  updatedAt?: any;
}

export interface Product {
  id: string;
  name: string;
  brandId: string;
  model: string;
  images: string[];
  description?: string;
  stock: number;
  isFeatured?: boolean;
  showcase?: string;
  status: 'published' | 'draft';
  source: 'manual';
  // Ana kategori: Güneş / Optik / Lens (ürün ayrımının birincil boyutu)
  category?: ProductCategory | null;
  // Cinsiyet/hedef kitle etiketi (isteğe bağlı). Güneş/Optik artık `category` alanında.
  type?: 'kadin' | 'erkek' | 'cocuk' | 'gunes' | 'optik' | 'unisex' | null;
  createdAt?: any;
  updatedAt?: any;
  seoTitle?: string;
  seoDesc?: string;
  // Legacy fields for migration
  img?: string;
  brand?: string;
}

export async function getProductServer(id: string): Promise<Product | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;

  const firebaseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products/${id}`;

  try {
    const res = await fetch(firebaseUrl, { next: { revalidate: 60 } });
    if (!res.ok) return null;

    const data = await res.json();
    if (!data.fields) return null;

    const fields = data.fields;
    
    // Parse images array or fallback to legacy img
    let images: string[] = [];
    if (fields.images && fields.images.arrayValue && fields.images.arrayValue.values) {
      images = fields.images.arrayValue.values.map((v: any) => v.stringValue || "");
    } else if (fields.img?.stringValue) {
      images = [fields.img.stringValue];
    }

    return {
      id: data.name.split("/").pop() || id,
      name: fields.name?.stringValue || "",
      brandId: fields.brandId?.stringValue || fields.brand?.stringValue || "",
      model: fields.model?.stringValue || "",
      images,
      description: fields.description?.stringValue || fields.desc?.stringValue || "",
      stock: fields.stock?.integerValue ? parseInt(fields.stock.integerValue, 10) : 0,
      isFeatured: fields.isFeatured?.booleanValue || false,
      showcase: fields.showcase?.stringValue || "",
      status: fields.status?.stringValue === 'draft' ? 'draft' : 'published',
      source: 'manual',
      category: isProductCategory(fields.category?.stringValue) ? (fields.category.stringValue as ProductCategory) : null,
      type: fields.type?.stringValue || null,
      seoTitle: fields.seoTitle?.stringValue || "",
      seoDesc: fields.seoDesc?.stringValue || "",
    };
  } catch (error) {
    console.error("Server-side product fetch error:", error);
    return null;
  }
}

export async function getAllProductsServer(): Promise<Product[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  const firebaseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?pageSize=1000`;

  try {
    const res = await fetch(firebaseUrl, { next: { revalidate: 60 } });
    if (!res.ok) return [];

    const data = await res.json();
    
    return (data.documents || []).map((doc: any) => {
      const fields = doc.fields;
      
      let images: string[] = [];
      if (fields.images && fields.images.arrayValue && fields.images.arrayValue.values) {
        images = fields.images.arrayValue.values.map((v: any) => v.stringValue || "");
      } else if (fields.img?.stringValue) {
        images = [fields.img.stringValue];
      }

      return {
        id: doc.name.split("/").pop() || "",
        name: fields.name?.stringValue || "",
        brandId: fields.brandId?.stringValue || fields.brand?.stringValue || "",
        model: fields.model?.stringValue || "",
        images,
        description: fields.description?.stringValue || fields.desc?.stringValue || "",
        stock: fields.stock?.integerValue ? parseInt(fields.stock.integerValue, 10) : 0,
        isFeatured: fields.isFeatured?.booleanValue || false,
        showcase: fields.showcase?.stringValue || "",
        status: fields.status?.stringValue === 'draft' ? 'draft' : 'published',
        source: 'manual',
        category: isProductCategory(fields.category?.stringValue) ? (fields.category.stringValue as ProductCategory) : null,
        type: fields.type?.stringValue || null,
        seoTitle: fields.seoTitle?.stringValue || "",
        seoDesc: fields.seoDesc?.stringValue || "",
      };
    });
  } catch (error) {
    console.error("Server-side all products fetch error:", error);
    return [];
  }
}

export async function getAllBrandsServer(): Promise<Brand[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  const firebaseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/brands?pageSize=1000`;

  try {
    const res = await fetch(firebaseUrl, { next: { revalidate: 60 } });
    if (!res.ok) return [];

    const data = await res.json();
    
    const brands = (data.documents || []).map((doc: any) => {
      const fields = doc.fields;
      const categories: ProductCategory[] = (fields.categories?.arrayValue?.values || [])
        .map((v: any) => v.stringValue)
        .filter((c: any): c is ProductCategory => isProductCategory(c));

      return {
        id: doc.name.split("/").pop() || "",
        name: fields.name?.stringValue || "",
        slug: fields.slug?.stringValue || "",
        order: fields.order?.integerValue ? parseInt(fields.order.integerValue, 10) : 999,
        logoUrl: fields.logoUrl?.stringValue || "",
        logoBg: fields.logoBg?.stringValue || "",
        categories,
      };
    });

    return brands.sort((a: Brand, b: Brand) => a.order - b.order);
  } catch (error) {
    console.error("Server-side brands fetch error:", error);
    return [];
  }
}

// Bir ürünün ETKİN kategorisini çözer.
// Önce yeni `category` alanı; yoksa eski `type` alanındaki gunes/optik değerinden türetir.
// Hiçbiri yoksa null = kategorisiz (yalnızca "Tümü" listelerinde görünür).
export function resolveCategory(p: Pick<Product, 'category' | 'type'>): ProductCategory | null {
  if (isProductCategory(p.category)) return p.category;
  if (p.type === 'gunes') return 'gunes';
  if (p.type === 'optik') return 'optik';
  return null;
}

// Sitede yayında ürünü bulunan kategorileri (sıralı) döndürür.
// Lens/Optik/Güneş linkleri yalnızca ürünü varsa görünsün diye kullanılır.
export async function getAvailableCategoriesServer(): Promise<ProductCategory[]> {
  const products = await getAllProductsServer();
  const present = new Set<ProductCategory>();
  for (const p of products) {
    if (p.status !== 'published') continue;
    const c = resolveCategory(p);
    if (c) present.add(c);
  }
  return CATEGORY_VALUES.filter((c) => present.has(c));
}

// Bir ürünün markaya ait olup olmadığı (id/slug/name eşleşmesi)
function productBelongsToBrand(p: Product, b: Brand): boolean {
  return p.brandId === b.id || p.brandId === b.slug || p.brandId === b.name;
}

// Markanın ETKİN kategorileri: panelde elle seçilmişse o, değilse yayındaki
// ürünlerinden türetilir. (Eski veri için site hemen doğru çalışsın diye.)
export function resolveBrandCategories(brand: Brand, products: Product[]): ProductCategory[] {
  if (brand.categories && brand.categories.length > 0) return brand.categories;
  const present = new Set<ProductCategory>();
  for (const p of products) {
    if (p.status !== 'published') continue;
    if (!productBelongsToBrand(p, brand)) continue;
    const c = resolveCategory(p);
    if (c) present.add(c);
  }
  return CATEGORY_VALUES.filter((c) => present.has(c));
}

// Tüm markaları, etkin kategorileri doldurulmuş şekilde döndürür.
// Site genelinde marka-kategori filtrelemesinin tek kaynağı budur.
export async function getBrandsWithCategoriesServer(): Promise<Brand[]> {
  const [brands, products] = await Promise.all([getAllBrandsServer(), getAllProductsServer()]);
  return brands.map((b) => ({ ...b, categories: resolveBrandCategories(b, products) }));
}

export async function getProductsByBrandServer(brandSlug: string): Promise<Product[]> {
  const brands = await getAllBrandsServer();
  const brand = brands.find(b => b.slug === brandSlug);

  const allProducts = await getAllProductsServer();

  if (!brand) return [];

  return allProducts.filter(p => p.status === 'published' && (p.brandId === brand.id || p.brandId === brand.slug || p.brandId === brand.name));
}

export async function getRelatedProductsServer(brandId: string, excludeId: string, limit: number = 4, category?: ProductCategory | null): Promise<Product[]> {
  const allProducts = await getAllProductsServer();
  const sameBrand = allProducts.filter((p) => p.status === 'published' && p.brandId === brandId && p.id !== excludeId);

  if (category) {
    // Aynı kategoriyi öncele, sonra markanın diğer ürünleriyle tamamla
    const sameCat = sameBrand.filter((p) => resolveCategory(p) === category);
    const rest = sameBrand.filter((p) => resolveCategory(p) !== category);
    return [...sameCat, ...rest].slice(0, limit);
  }

  return sameBrand.slice(0, limit);
}
