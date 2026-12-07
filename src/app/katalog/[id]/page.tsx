// src/app/katalog/[id]/page.tsx
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import ProductDetailClient from '@/components/ProductDetailClient';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

function isRowActive(row: any): boolean {
  if (!row || typeof row !== 'object') return false;
  if (row.is_active === false || row.isActive === false) return false;
  return true;
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;
  const rawParam = resolvedParams?.id ? decodeURIComponent(String(resolvedParams.id)).trim() : '';

  let product: any = null;

  if (rawParam) {
    // 1. Coba cari produk berdasarkan kolom 'slug' terlebih dahulu
    const { data: productBySlug, error: errorBySlug } = await supabase
      .from('products')
      .select('*, variant_products(*)')
      .eq('slug', rawParam)
      .maybeSingle();

    if (!errorBySlug && productBySlug) {
      product = productBySlug;
    }

    // 2. Jika tidak ditemukan lewat slug, coba cari berdasarkan kolom 'id'
    if (!product) {
      const { data: productById, error: errorById } = await supabase
        .from('products')
        .select('*, variant_products(*)')
        .eq('id', rawParam)
        .maybeSingle();

      if (!errorById && productById) {
        product = productById;
      }
    }
  }

  // Jika tidak ditemukan atau produk utama sedang disembunyikan di katalog pengunjung
  if (!product || !isRowActive(product)) {
    return (
      <div className="min-h-[75vh] bg-white flex items-center justify-center px-4 pt-28 pb-20">
        <div className="max-w-lg w-full bg-neutral-50 border border-neutral-200 rounded-3xl p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <span className="inline-block text-[10px] font-sans font-extrabold uppercase tracking-[0.24em] text-[#9A5D0A]">
            Surya Snack Banyuwangi
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#5A0A14]">
            Produk Tidak Ditemukan
          </h2>
          <p className="text-[#5f524a] font-sans text-xs sm:text-sm leading-relaxed">
            Maaf, data produk yang Anda cari sedang tidak tersedia atau tautan sudah tidak valid.
          </p>
          <div className="pt-2">
            <Link
              href="/katalog"
              className="inline-block bg-[#5A0A14] hover:bg-[#46070F] text-amber-200 px-7 py-3 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition shadow-sm"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Ambil data produk lainnya yang aktif (untuk rekomendasi di bagian bawah)
  const { data: relatedProductsRaw } = await supabase
    .from('products')
    .select('*')
    .neq('id', product.id)
    .neq('is_active', false)
    .limit(4);

  const relatedProducts = (relatedProductsRaw || []).filter(isRowActive);

  // Saring hanya varian yang aktif (tidak disembunyikan)
  const rawVariants = Array.isArray(product.variant_products)
    ? product.variant_products
    : [];
  const activeVariants = rawVariants.filter(isRowActive);

  // Mapping variant_products ke variants agar cocok dengan Client Component
  const formattedProduct = {
    ...product,
    variants: activeVariants,
  };

  return (
    <ProductDetailClient
      product={formattedProduct}
      relatedProducts={relatedProducts}
    />
  );
}