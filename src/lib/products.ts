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
export async function getFeaturedProducts(limit: number = 8): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:variant_products(*)")
    .eq("is_active", true)
    .eq("is_popular", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Gagal mengambil produk unggulan:", error.message);
    return [];
  }

  return (data || []).map((item: any) => ({
    ...item,
    variants: Array.isArray(item.variants)
      ? item.variants.filter(
          (v: any) => v && v.is_active !== false && v.isActive !== false
        )
      : [],
  }));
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