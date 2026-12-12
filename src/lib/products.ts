// src/lib/products.ts
import { supabase } from "@/lib/supabase";
import type { Product } from "@/types";

// Helper untuk format mata uang Rupiah
export function formatRupiah(price: number | null | undefined): string {
  if (price === null || price === undefined) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

// Ambil semua produk aktif beserta variannya
export async function getAllProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:variant_products(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil data produk:", error.message);
    return [];
  }

  return data || [];
}

// Ambil produk unggulan untuk halaman utama (featured products) beserta variannya
export async function getFeaturedProducts(limit: number = 12): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:variant_products(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil produk unggulan:", error.message);
    return [];
  }

  const featuredItems: any[] = [];

  (data || []).forEach((item: any) => {
    const activeVariants = Array.isArray(item.variants)
      ? item.variants.filter(
          (v: any) => v && v.is_active !== false && v.isActive !== false
        )
      : [];

    if (Boolean(item.is_popular)) {
      featuredItems.push({
        ...item,
        variants: activeVariants,
      });
    }

    activeVariants.forEach((variant: any) => {
      if (Boolean(variant.is_popular)) {
        const variantName = (variant.name || "").trim();
        const combinedName = variantName
          ? `${item.name} - ${variantName}`
          : item.name;

        featuredItems.push({
          ...item,
          id: `${item.id}?variant=${encodeURIComponent(String(variant.id ?? variantName))}`,
          name: combinedName,
          price:
            variant.price !== null && variant.price !== undefined
              ? variant.price
              : item.price,
          stock:
            variant.stock !== null && variant.stock !== undefined
              ? variant.stock
              : item.stock,
          weight: variant.weight || item.weight,
          origin: variant.origin || item.origin,
          image_url: variant.image_url || item.image_url,
          description: variant.description || item.description,
          ingredients: variant.ingredients || item.ingredients,
          key_features: variant.key_features || item.key_features,
          packaging_standard:
            variant.packaging_standard || item.packaging_standard,
          is_popular: true,
          variants: activeVariants,
          featuredVariant: variant,
        });
      }
    });
  });

  return featuredItems.slice(0, limit);
}

// Ambil detail produk berdasarkan slug beserta variannya
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:variant_products(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail produk:", error.message);
    return null;
  }

  return data;
}

// Ambil detail produk berdasarkan ID beserta variannya
export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:variant_products(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail produk berdasarkan ID:", error.message);
    return null;
  }

  return data;
}