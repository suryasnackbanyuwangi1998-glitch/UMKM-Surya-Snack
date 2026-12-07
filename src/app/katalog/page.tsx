// src/app/katalog/page.tsx
'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import ProductCard from '@/components/ProductCard';
import { getAllProducts } from '@/lib/products';
import { useLanguage } from '@/context/LanguageContext';
import { useStoreContact } from '@/context/ContactProvider';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

const DEFAULT_CATALOG_TEXT = {
  id: {
    breadcrumb: 'Surya Snack Banyuwangi • Katalog Produk',
    title: 'Katalog Produk Surya Snack',
    desc: 'Temukan pilihan makanan dan minuman khas Banyuwangi, atau tanya langsung ke admin lewat WhatsApp.',
    searchTitle: 'Cari Produk',
    searchPlaceholder: 'Ketik nama makanan atau minuman...',
    catTitle: 'Kategori Pilihan',
    allProd: 'Semua Produk',
    food: 'Makanan',
    beverage: 'Minuman',
    reset: 'Reset Filter',
    detailBtn: 'Lihat Detail',
    prevPage: '← Sebelumnya',
    nextPage: 'Berikutnya →',
    noResultTitle: 'Produk Tidak Ditemukan',
    noResultDesc:
      'Maaf, tidak ada produk makanan atau minuman yang cocok dengan pencarian Anda.',
    resetBtn: 'Tampilkan Semua Produk',
    ctaLabel: 'Surya Snack Banyuwangi',
    ctaTitle: 'Bingung Memilih Oleh-Oleh atau Butuh Info Produk?',
    ctaDesc:
      'Hubungi admin Surya Snack langsung lewat WhatsApp untuk tanya detail produk, kemasan, dan ketersediaan.',
    backHomeBtn: 'Kembali ke Beranda',
    waBtn: 'Tanya via WhatsApp',
  },
  en: {
    breadcrumb: 'Surya Snack Banyuwangi • Product Catalog',
    title: 'Surya Snack Product Catalog',
    desc: 'Find Banyuwangi food and beverage selections, or ask our admin directly via WhatsApp.',
    searchTitle: 'Search Product',
    searchPlaceholder: 'Type food or beverage name...',
    catTitle: 'Categories',
    allProd: 'All Products',
    food: 'Food',
    beverage: 'Beverages',
    reset: 'Reset Filter',
    detailBtn: 'View Details',
    prevPage: '← Prev',
    nextPage: 'Next →',
    noResultTitle: 'Products Not Found',
    noResultDesc:
      'Sorry, no food or beverage products match your search criteria.',
    resetBtn: 'Show All Products',
    ctaLabel: 'Surya Snack Banyuwangi',
    ctaTitle: 'Unsure What Souvenirs to Pick or Need Product Info?',
    ctaDesc:
      'Contact Surya Snack admin directly via WhatsApp for product details, packaging, and availability.',
    backHomeBtn: 'Back to Home',
    waBtn: 'Ask via WhatsApp',
  },
};

function isProductVisibleForPublic(item: any): boolean {
  if (!item || typeof item !== 'object') return false;
  if (item.is_active === false || item.isActive === false) return false;
  return true;
}

function sanitizePublicProduct(item: any): Product {
  const rawVariants = Array.isArray(item?.variants) ? item.variants : [];
  const activeVariants = rawVariants.filter(
    (v: any) => v && v.is_active !== false && v.isActive !== false
  );

  return {
    ...item,
    variants: activeVariants,
  };
}

function mergeCatalogText(settings: Record<string, any> | null | undefined) {
  if (!settings) return DEFAULT_CATALOG_TEXT;

  const pick = (dbVal: any, fallback: string) =>
    typeof dbVal === 'string' && dbVal.trim() !== '' ? dbVal.trim() : fallback;

  return {
    id: {
      breadcrumb: pick(
        settings.catalog_breadcrumb,
        DEFAULT_CATALOG_TEXT.id.breadcrumb
      ),
      title: pick(settings.catalog_title, DEFAULT_CATALOG_TEXT.id.title),
      desc: pick(settings.catalog_desc, DEFAULT_CATALOG_TEXT.id.desc),
      searchTitle: pick(
        settings.catalog_search_title,
        DEFAULT_CATALOG_TEXT.id.searchTitle
      ),
      searchPlaceholder: pick(
        settings.catalog_search_placeholder,
        DEFAULT_CATALOG_TEXT.id.searchPlaceholder
      ),
      catTitle: pick(
        settings.catalog_category_title,
        DEFAULT_CATALOG_TEXT.id.catTitle
      ),
      allProd: pick(
        settings.catalog_all_label,
        DEFAULT_CATALOG_TEXT.id.allProd
      ),
      food: pick(settings.catalog_food_label, DEFAULT_CATALOG_TEXT.id.food),
      beverage: pick(
        settings.catalog_beverage_label,
        DEFAULT_CATALOG_TEXT.id.beverage
      ),
      reset: pick(settings.catalog_reset_label, DEFAULT_CATALOG_TEXT.id.reset),
      detailBtn: pick(
        settings.catalog_detail_btn,
        DEFAULT_CATALOG_TEXT.id.detailBtn
      ),
      prevPage: pick(
        settings.catalog_prev_btn,
        DEFAULT_CATALOG_TEXT.id.prevPage
      ),
      nextPage: pick(
        settings.catalog_next_btn,
        DEFAULT_CATALOG_TEXT.id.nextPage
      ),
      noResultTitle: pick(
        settings.catalog_empty_title,
        DEFAULT_CATALOG_TEXT.id.noResultTitle
      ),
      noResultDesc: pick(
        settings.catalog_empty_desc,
        DEFAULT_CATALOG_TEXT.id.noResultDesc
      ),
      resetBtn: pick(
        settings.catalog_empty_btn,
        DEFAULT_CATALOG_TEXT.id.resetBtn
      ),
      ctaLabel: pick(
        settings.catalog_cta_label,
        DEFAULT_CATALOG_TEXT.id.ctaLabel
      ),
      ctaTitle: pick(
        settings.catalog_cta_title,
        DEFAULT_CATALOG_TEXT.id.ctaTitle
      ),
      ctaDesc: pick(
        settings.catalog_cta_desc,
        DEFAULT_CATALOG_TEXT.id.ctaDesc
      ),
      backHomeBtn: pick(
        settings.catalog_back_home_btn,
        DEFAULT_CATALOG_TEXT.id.backHomeBtn
      ),
      waBtn: pick(settings.catalog_wa_btn, DEFAULT_CATALOG_TEXT.id.waBtn),
    },
    en: {
      breadcrumb: pick(
        settings.catalog_breadcrumb_en,
        DEFAULT_CATALOG_TEXT.en.breadcrumb
      ),
      title: pick(settings.catalog_title_en, DEFAULT_CATALOG_TEXT.en.title),
      desc: pick(settings.catalog_desc_en, DEFAULT_CATALOG_TEXT.en.desc),
      searchTitle: pick(
        settings.catalog_search_title_en,
        DEFAULT_CATALOG_TEXT.en.searchTitle
      ),
      searchPlaceholder: pick(
        settings.catalog_search_placeholder_en,
        DEFAULT_CATALOG_TEXT.en.searchPlaceholder
      ),
      catTitle: pick(
        settings.catalog_category_title_en,
        DEFAULT_CATALOG_TEXT.en.catTitle
      ),
      allProd: pick(
        settings.catalog_all_label_en,
        DEFAULT_CATALOG_TEXT.en.allProd
      ),
      food: pick(settings.catalog_food_label_en, DEFAULT_CATALOG_TEXT.en.food),
      beverage: pick(
        settings.catalog_beverage_label_en,
        DEFAULT_CATALOG_TEXT.en.beverage
      ),
      reset: pick(
        settings.catalog_reset_label_en,
        DEFAULT_CATALOG_TEXT.en.reset
      ),
      detailBtn: pick(
        settings.catalog_detail_btn_en,
        DEFAULT_CATALOG_TEXT.en.detailBtn
      ),
      prevPage: pick(
        settings.catalog_prev_btn_en,
        DEFAULT_CATALOG_TEXT.en.prevPage
      ),
      nextPage: pick(
        settings.catalog_next_btn_en,
        DEFAULT_CATALOG_TEXT.en.nextPage
      ),
      noResultTitle: pick(
        settings.catalog_empty_title_en,
        DEFAULT_CATALOG_TEXT.en.noResultTitle
      ),
      noResultDesc: pick(
        settings.catalog_empty_desc_en,
        DEFAULT_CATALOG_TEXT.en.noResultDesc
      ),
      resetBtn: pick(
        settings.catalog_empty_btn_en,
        DEFAULT_CATALOG_TEXT.en.resetBtn
      ),
      ctaLabel: pick(
        settings.catalog_cta_label_en,
        DEFAULT_CATALOG_TEXT.en.ctaLabel
      ),
      ctaTitle: pick(
        settings.catalog_cta_title_en,
        DEFAULT_CATALOG_TEXT.en.ctaTitle
      ),
      ctaDesc: pick(
        settings.catalog_cta_desc_en,
        DEFAULT_CATALOG_TEXT.en.ctaDesc
      ),
      backHomeBtn: pick(
        settings.catalog_back_home_btn_en,
        DEFAULT_CATALOG_TEXT.en.backHomeBtn
      ),
      waBtn: pick(settings.catalog_wa_btn_en, DEFAULT_CATALOG_TEXT.en.waBtn),
    },
  };
}

function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : '0ms' }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function KatalogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get('search');
  const category = searchParams.get('category');
  const page = searchParams.get('page');

  const { lang } = useLanguage();
  const { getWaLink } = useStoreContact();
  const [heroMounted, setHeroMounted] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [catalogText, setCatalogText] = useState(DEFAULT_CATALOG_TEXT);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(search || '');

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setHeroMounted(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    setSearchInput(search || '');
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const currentSearch = search || '';
      if (searchInput.trim() === currentSearch) return;

      const params = new URLSearchParams(searchParams.toString());
      if (searchInput.trim()) {
        params.set('search', searchInput.trim());
      } else {
        params.delete('search');
      }
      params.delete('page');

      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, search, searchParams, pathname, router]);

  useEffect(() => {
    let isMounted = true;

    async function fetchCatalogData() {
      try {
        const [productsRes, settingsRes] = await Promise.allSettled([
          getAllProducts(),
          supabase
            .from('store_settings')
            .select('*')
            .eq('id', 'main')
            .maybeSingle(),
        ]);

        if (!isMounted) return;

        if (productsRes.status === 'fulfilled') {
          const visibleProducts = (productsRes.value || [])
            .filter(isProductVisibleForPublic)
            .map(sanitizePublicProduct);
          setAllProducts(visibleProducts);
        } else {
          console.error('Gagal memuat produk katalog:', productsRes.reason);
        }

        if (
          settingsRes.status === 'fulfilled' &&
          !settingsRes.value.error &&
          settingsRes.value.data
        ) {
          setCatalogText(mergeCatalogText(settingsRes.value.data));
        }
      } catch (err) {
        console.error('Gagal memuat data katalog:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchCatalogData();

    const channel = supabase
      .channel('katalog-store-settings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'store_settings',
          filter: 'id=eq.main',
        },
        (payload) => {
          if (isMounted && payload.new) {
            setCatalogText(
              mergeCatalogText(payload.new as Record<string, any>)
            );
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const query = search?.toLowerCase().trim() || '';
  const activeCategory = category?.trim() || 'semua';
  const currentPage = Number(page) || 1;
  const itemsPerPage = 8;

  const t = catalogText[lang] || catalogText.id;

  const categories = [
    { id: 'semua', label: t.allProd, count: allProducts.length },
    {
      id: 'Makanan',
      label: t.food,
      count: allProducts.filter(
        (p) => p.category?.trim().toLowerCase() === 'makanan'
      ).length,
    },
    {
      id: 'Minuman',
      label: t.beverage,
      count: allProducts.filter(
        (p) => p.category?.trim().toLowerCase() === 'minuman'
      ).length,
    },
  ];

  let filteredProducts = allProducts;
  if (activeCategory && activeCategory !== 'semua') {
    filteredProducts = filteredProducts.filter((p) => {
      const cat = p.category?.trim() || '';
      return cat.toLowerCase() === activeCategory.toLowerCase();
    });
  }

  if (query) {
    const cleanQueryNumber = query.replace(/[.,]/g, '');
    const isNumericQuery =
      !isNaN(Number(cleanQueryNumber)) && cleanQueryNumber !== '';

    filteredProducts = filteredProducts.filter((p) => {
      const name = p.name ? p.name.toLowerCase() : '';
      const rawPrice =
        p.price !== undefined && p.price !== null ? String(p.price) : '';
      const cleanPriceNumber = rawPrice.replace(/[.,]/g, '');

      const matchName = name.includes(query);
      const matchPrice =
        isNumericQuery &&
        (cleanPriceNumber === cleanQueryNumber ||
          cleanPriceNumber.includes(cleanQueryNumber));

      return matchName || matchPrice;
    });
  }

  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const isFiltered = Boolean(
    query || (activeCategory && activeCategory !== 'semua')
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white font-['Inter',sans-serif]">
        <p className="text-xs font-bold text-[#4A0810] animate-pulse">
          {lang === 'en' ? 'Loading Catalog...' : 'Memuat Katalog...'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#4A0810] font-['Inter',sans-serif] selection:bg-[#4A0810] selection:text-white antialiased overflow-x-hidden">
      {/* ================= 1. HEADER KATALOG ================= */}
      <section className="bg-white">
        <div
          className={`max-w-280 mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-4 sm:pb-6 transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
            heroMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#4A0810]/25 shadow-2xs max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#4A0810] shrink-0" />
                <span className="text-xs font-semibold text-[#4A0810] truncate">
                  {t.breadcrumb}
                </span>
              </div>

              <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-[26px] sm:text-[34px] lg:text-[36px] font-extrabold text-[#4A0810] leading-[1.2] tracking-tight">
                {t.title}
              </h1>
            </div>

            <p className="text-[14px] sm:text-[15px] text-[#4A0810]/80 leading-[1.6] max-w-md">
              {t.desc}
            </p>
          </div>
        </div>
      </section>

      {/* ================= 2. TOOLBAR PENCARIAN, KATEGORI & GRID PRODUK ================= */}
      <section className="bg-white">
        <RevealOnScroll className="max-w-280 mx-auto px-4 sm:px-6 pt-4 pb-10 sm:pb-14 space-y-6">
          {/* Toolbar Pencarian (Kiri) + Tab Kategori Makanan & Minuman (Kanan) */}
          <div className="bg-white border border-[#4A0810]/20 rounded-2xl p-3.5 sm:px-5 sm:py-3.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
            {/* Input Pencarian */}
            <div className="w-full md:w-80 lg:w-96 shrink-0">
              <div className="relative w-full">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#4A0810]/55">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchTitle}
                  className="w-full min-h-10.5 bg-white border border-[#4A0810]/25 rounded-[10px] pl-10 pr-4 py-2 text-xs sm:text-sm text-[#4A0810] placeholder:text-[#4A0810]/45 focus:outline-none focus:border-[#4A0810] transition-colors"
                />
              </div>
            </div>

            {/* Tab Kategori: Semua, Makanan, Minuman */}
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              {categories.map((cat) => {
                const isCatActive =
                  activeCategory.toLowerCase() === cat.id.toLowerCase();
                return (
                  <Link
                    key={cat.id}
                    href={`/katalog?category=${encodeURIComponent(cat.id)}${search ? `&search=${encodeURIComponent(search)}` : ''}`}
                    className={`inline-flex items-center justify-center gap-2 min-h-10.5 px-4 py-2 rounded-[10px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] ${
                      isCatActive
                        ? 'bg-[#4A0810] text-white shadow-2xs'
                        : 'bg-white text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] hover:bg-stone-50'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                        isCatActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#4A0810]/10 text-[#4A0810]'
                      }`}
                    >
                      {cat.count}
                    </span>
                  </Link>
                );
              })}

              {isFiltered && (
                <Link
                  href="/katalog"
                  className="inline-flex items-center justify-center min-h-10.5 px-3.5 py-2 rounded-[10px] text-xs font-semibold text-[#4A0810] border border-[#4A0810]/25 bg-white hover:bg-stone-50 whitespace-nowrap transition-colors"
                >
                  {t.reset} ✕
                </Link>
              )}
            </div>
          </div>

          {/* Grid Produk */}
          {paginatedProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 sm:p-14 text-center border border-dashed border-[#4A0810]/30 space-y-4 shadow-2xs">
              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-[#4A0810]">
                {t.noResultTitle}
              </h3>
              <p className="text-sm text-[#4A0810]/80 max-w-md mx-auto leading-relaxed">
                {t.noResultDesc}
              </p>
              <div className="pt-2">
                <Link
                  href="/katalog"
                  className="inline-flex items-center justify-center gap-2 min-h-10.5 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold px-6 py-2.5 rounded-[10px] text-xs sm:text-sm transition-all duration-200 shadow-xs"
                >
                  <span>{t.resetBtn}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {paginatedProducts.map((product) => (
                <div
                  key={product.id}
                  className="transition-transform duration-300 ease-out hover:-translate-y-1"
                >
                  <ProductCard
                    product={product}
                    detailLabel={t.detailBtn}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Paginasi */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
              {currentPage > 1 && (
                <Link
                  href={`/katalog?category=${encodeURIComponent(activeCategory)}${search ? `&search=${encodeURIComponent(search)}` : ''}&page=${currentPage - 1}`}
                  className="inline-flex items-center justify-center min-h-10.5 px-4 py-2 rounded-[10px] bg-white border border-[#4A0810]/25 text-xs sm:text-sm font-semibold text-[#4A0810] hover:bg-[#4A0810] hover:text-white transition-all duration-200"
                >
                  {t.prevPage}
                </Link>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => {
                  const isPageActive = pageNum === currentPage;
                  return (
                    <Link
                      key={pageNum}
                      href={`/katalog?category=${encodeURIComponent(activeCategory)}${search ? `&search=${encodeURIComponent(search)}` : ''}&page=${pageNum}`}
                      className={`min-w-10.5 min-h-10.5 px-3 flex items-center justify-center rounded-[10px] text-xs sm:text-sm font-semibold transition-all duration-200 ${
                        isPageActive
                          ? 'bg-[#4A0810] text-white border border-[#4A0810] shadow-2xs'
                          : 'bg-white text-[#4A0810] border border-[#4A0810]/25 hover:bg-stone-50'
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                }
              )}

              {currentPage < totalPages && (
                <Link
                  href={`/katalog?category=${encodeURIComponent(activeCategory)}${search ? `&search=${encodeURIComponent(search)}` : ''}&page=${currentPage + 1}`}
                  className="inline-flex items-center justify-center min-h-10.5 px-4 py-2 rounded-[10px] bg-white border border-[#4A0810]/25 text-xs sm:text-sm font-semibold text-[#4A0810] hover:bg-[#4A0810] hover:text-white transition-all duration-200"
                >
                  {t.nextPage}
                </Link>
              )}
            </div>
          )}
        </RevealOnScroll>
      </section>

      {/* ================= 3. BANNER CTA WHATSAPP ================= */}
      <RevealOnScroll
        delayMs={100}
        className="max-w-280 mx-auto px-4 sm:px-6 pt-4 pb-16 bg-white"
      >
        <div className="bg-white border border-[#4A0810]/25 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xs transition-shadow duration-300 hover:shadow-sm">
          <div className="space-y-1.5 text-center lg:text-left max-w-xl">
            <span className="text-xs font-semibold text-[#4A0810]">
              {t.ctaLabel}
            </span>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[24px] font-bold text-[#4A0810] leading-[1.3]">
              {t.ctaTitle}
            </h2>
            <p className="text-[14px] sm:text-[15px] text-[#4A0810]/80 leading-[1.6]">
              {t.ctaDesc}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto shrink-0">
            <Link
              href="/"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#4A0810] hover:bg-[#32040A] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              <span>{t.backHomeBtn}</span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <a
              href={getWaLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              <FontAwesomeIcon
                icon={faWhatsapp}
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
              />
              <span>{t.waBtn}</span>
            </a>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
}

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white font-['Inter',sans-serif]">
          <p className="text-xs font-bold text-[#4A0810] animate-pulse">
            Memuat Katalog...
          </p>
        </div>
      }
    >
      <KatalogContent />
    </Suspense>
  );
}