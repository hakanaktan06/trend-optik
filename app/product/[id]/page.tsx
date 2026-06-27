import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductServer, getRelatedProductsServer, getAllProductsServer, getAllBrandsServer, resolveCategory } from "@/lib/firestore-server";
import ProductClientUI from "@/components/product/ProductClientUI";

// ISR: Cache refresh every minute (stock changes must reflect quickly)
export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getAllProductsServer();
  return products.map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await params;
  const product = await getProductServer(p.id);

  if (!product) {
    return {
      title: "Ürün Bulunamadı | Trend Optik Mersin",
      description: "Aradığınız ürün bulunamadı.",
    };
  }

  const brands = await getAllBrandsServer();
  const brandName = brands.find(b => b.id === product.brandId || b.slug === product.brandId || b.name === product.brandId)?.name || product.brandId;

  const titleBase = product.seoTitle ||
    `${brandName} ${product.model} — ${product.name}`;
  const title = `${titleBase} | Trend Optik Mersin`;
  const description = product.seoDesc ||
    `${brandName} ${product.model} modelini Trend Optik Mersin'de keşfedin. Bilgi almak için WhatsApp'tan hemen ulaşın.`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `https://trendoptikmersin.com/product/${p.id}`,
    },
    openGraph: {
      title,
      description,
      images: [
        {
          url: product.images?.[0] || "/placeholder.png",
          width: 800,
          height: 800,
          alt: `${brandName} ${product.model} - Trend Optik Mersin`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [product.images?.[0] || "/placeholder.png"],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await params;
  const product = await getProductServer(p.id);

  if (!product) {
    notFound();
  }

  const brands = await getAllBrandsServer();
  const brandDoc = brands.find(b => b.id === product.brandId || b.slug === product.brandId || b.name === product.brandId);
  const brandName = brandDoc?.name || product.brandId;
  const brandSlug = brandDoc?.slug || product.brandId;
  const productCat = resolveCategory(product);

  const related = await getRelatedProductsServer(product.brandId, product.id, 4, productCat);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${product.name} ${product.model}`,
    "image": product.images?.length ? product.images : ["https://trendoptikmersin.com/placeholder.png"],
    "sku": product.model,
    ...(brandName && { "brand": { "@type": "Brand", "name": brandName } }),
    ...(product.description && { "description": product.description }),
    "offers": {
      "@type": "Offer",
      "priceCurrency": "TRY",
      "availability": product.stock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      "url": `https://trendoptikmersin.com/product/${p.id}`,
      "seller": { "@type": "Organization", "name": "Trend Optik Mersin" }
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Ana Sayfa",
        "item": "https://trendoptikmersin.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": brandName,
        "item": `https://trendoptikmersin.com/marka/${brandSlug}${productCat ? `?kategori=${productCat}` : ""}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": product.name,
        "item": `https://trendoptikmersin.com/product/${p.id}`
      }
    ]
  };

  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20 overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductClientUI product={product} related={related} brandName={brandName} brandSlug={brandSlug} category={productCat} />
    </main>
  );
}
