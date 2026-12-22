// src/components/ProductDetailClient.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faLocationDot,
  faWeightHanging,
  faBoxOpen,
  faFire,
  faMagnifyingGlassPlus,
  faXmark,
  faShieldHeart,
  faHeart,
  faLayerGroup,
  faCheck,
  faAward,
  faArrowRight,
  faCalendarCheck,
  faCartPlus,
  faMinus,
  faPlus,
  faShoppingBag,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartProvider';
import { supabase } from '@/lib/supabase';

export interface ProductVariantItem {
  id?: string;
  name: string;
  name_en?: string | null;
  price: number;
  stock: number;
  expired_date?: string | null;
  image_url?: string | null;
  description?: string | null;
  description_en?: string | null;
  ingredients?: string | null;
  ingredients_en?: string | null;
  key_features?: string | string[] | null;
  key_features_en?: string | string[] | null;
  packaging_standard?: string | null;
  packaging_standard_en?: string | null;
  is_best_seller?: boolean | null;
  isBestSeller?: boolean | null;
  best_seller_reason?: string | null;
  bestSellerReason?: string | null;
  best_seller_reason_en?: string | null;
}

export interface ProductDetailData {
  id: string;
  slug?: string;
  name: string;
  name_en?: string | null;
  badge?: string | null;
  badge_en?: string | null;
  is_best_seller?: boolean | null;
  isBestSeller?: boolean | null;
  best_seller_reason?: string | null;
  bestSellerReason?: string | null;
  best_seller_reason_en?: string | null;
  category?: string | null;
  price: number | null;
  stock?: number | null;
  weight?: string | null;
  expired_date?: string | null;
  sales?: number | null;
  image_url?: string | null;
  images?: string[] | null;
  description?: string | null;
  description_en?: string | null;
  long_description?: string | null;
  long_description_en?: string | null;
  ingredients?: string | null;
  ingredients_en?: string | null;
  key_features?: string | string[] | null;
  key_features_en?: string | string[] | null;
  packaging_standard?: string | null;
  packaging_standard_en?: string | null;
  variants?: ProductVariantItem[] | null;
}

interface ProductDetailClientProps {
  product: ProductDetailData;
  relatedProducts?: ProductDetailData[];
}

interface AddedPopupState {
  name: string;
  variant?: string;
  quantity: number;
  price: number;
  image: string;
}

const GLOBAL_TR_CACHE = new Map<string, string>();

function formatWaNumber(num: string): string {
  let clean = num.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  return clean;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function replaceProductNameInText(
  text: string,
  fromName: string,
  toName: string
): string {
  if (!text || !fromName || !toName || fromName === toName) return text;
  const regex = new RegExp(escapeRegExp(fromName), 'gi');
  return text.replace(regex, toName);
}

function extractLeadingEmoji(text: string): { prefix: string; coreText: string } {
  const match = text.match(/^([\p{Extended_Pictographic}\u2600-\u27BF\uFE0F\s]+)(.*)$/u);
  if (match && match[2].trim().length > 0) {
    return {
      prefix: match[1],
      coreText: match[2].trim(),
    };
  }
  return { prefix: '', coreText: text.trim() };
}

function cleanListLines(rawInput: unknown): string[] {
  if (!rawInput) return [];
  const rawString = Array.isArray(rawInput)
    ? rawInput.join('\n')
    : String(rawInput);

  return rawString
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\u2022]\s*/, '').trim())
    .filter((line) => line.length > 0);
}

function splitParagraphLines(rawInput: unknown): string[] {
  if (!rawInput) return [];
  return String(rawInput)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default function ProductDetailClient({
  product,
  relatedProducts = [],
}: ProductDetailClientProps) {
  const { lang } = useLanguage();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [addedPopup, setAddedPopup] = useState<AddedPopupState | null>(null);

  const [waNumbers, setWaNumbers] = useState<{ wa1: string; wa2: string }>({
    wa1: '089509604700',
    wa2: '',
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchWhatsAppNumbers() {
      try {
        const [{ data: contactData }, { data: storeData }] = await Promise.all([
          supabase
            .from('contacts')
            .select('whatsapp1, whatsapp2')
            .eq('id', 'informasi_utama')
            .maybeSingle(),
          supabase
            .from('store_settings')
            .select('whatsapp_number, whatsapp_number_2')
            .eq('id', 'main')
            .maybeSingle(),
        ]);

        if (!isMounted) return;

        const primary =
          contactData?.whatsapp1?.trim() ||
          storeData?.whatsapp_number?.trim() ||
          '089509604700';

        const secondary =
          contactData?.whatsapp2 !== undefined && contactData?.whatsapp2 !== null
            ? contactData.whatsapp2.trim()
            : storeData?.whatsapp_number_2?.trim() || '';

        setWaNumbers({
          wa1: primary,
          wa2: secondary,
        });
      } catch (err) {
        console.error('Gagal memuat nomor WhatsApp admin:', err);
      }
    }

    fetchWhatsAppNumbers();

    return () => {
      isMounted = false;
    };
  }, []);

  const [translatedDict, setTranslatedDict] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  const validVariants = useMemo<ProductVariantItem[]>(
    () =>
      Array.isArray(product?.variants)
        ? product.variants.filter(
            (v): v is ProductVariantItem =>
              Boolean(v && typeof v.name === 'string' && v.name.trim() !== '')
          )
        : [],
    [product?.variants]
  );
  const hasVariants = validVariants.length > 0;

  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(-1);
  const activeVariant =
    hasVariants && selectedVariantIndex >= 0
      ? validVariants[selectedVariantIndex]
      : null;

  const currentPrice = activeVariant ? activeVariant.price : product.price;
  const currentStock = activeVariant ? activeVariant.stock : product.stock;

  useEffect(() => {
    setQuantity(1);
  }, [selectedVariantIndex, product.id]);

  const storageKey = `surya_snack_tr_${lang}_v7`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, string>;
        Object.entries(parsed).forEach(([k, v]) => {
          GLOBAL_TR_CACHE.set(`${lang}:${k}`, v);
        });
        setTranslatedDict(parsed);
      } else {
        setTranslatedDict({});
      }
    } catch {
      setTranslatedDict({});
    }
  }, [lang, storageKey]);

  useEffect(() => {
    if (!product) return;

    let isCancelled = false;

    async function fetchBatchTranslations() {
      const uniqueQueue: Array<{
        originalKey: string;
        prefix: string;
        cleanText: string;
      }> = [];
      const addedSet = new Set<string>();

      const enqueueText = (rawText: unknown) => {
        if (!rawText) return;
        const full = String(rawText).trim();
        if (!full) return;
        const cacheKey = `${lang}:${full}`;
        if (!GLOBAL_TR_CACHE.has(cacheKey) && !addedSet.has(full)) {
          addedSet.add(full);
          const { prefix, coreText } = extractLeadingEmoji(full);
          uniqueQueue.push({
            originalKey: full,
            prefix,
            cleanText: coreText,
          });
        }
      };

      const enqueueParagraphs = (rawBlock: unknown) => {
        splitParagraphLines(rawBlock).forEach((line) => enqueueText(line));
      };

      const enqueueLines = (rawList: unknown) => {
        cleanListLines(rawList).forEach((line) => enqueueText(line));
      };

      const collectItemFields = (
        item:
          | Partial<
              Omit<ProductDetailData & ProductVariantItem, 'price' | 'stock'>
            >
          | null
          | undefined
      ) => {
        if (!item) return;

        if (lang === 'en') {
          if (!item.badge_en) enqueueText(item.badge);

          const rawReason =
            item.best_seller_reason || item.bestSellerReason || '';
          if (!item.best_seller_reason_en && rawReason) {
            enqueueParagraphs(rawReason);
          }

          const descEn = item.long_description_en || item.description_en;
          const descId = item.long_description || item.description;
          if (!descEn) enqueueParagraphs(descId);

          if (!item.key_features_en) enqueueLines(item.key_features);
          if (!item.ingredients_en) enqueueLines(item.ingredients);
          if (!item.packaging_standard_en)
            enqueueParagraphs(item.packaging_standard);
        } else {
          enqueueText(item.badge);

          const rawReason =
            item.best_seller_reason || item.bestSellerReason || '';
          if (rawReason) enqueueParagraphs(rawReason);

          enqueueParagraphs(item.long_description || item.description);
          enqueueLines(item.key_features);
          enqueueLines(item.ingredients);
          enqueueParagraphs(item.packaging_standard);
        }
      };

      collectItemFields(product);
      validVariants.forEach((variant) => collectItemFields(variant));

      if (uniqueQueue.length === 0) return;

      setIsTranslating(true);

      const CHUNK_SIZE = 5;
      for (let i = 0; i < uniqueQueue.length; i += CHUNK_SIZE) {
        if (isCancelled) break;
        const chunk = uniqueQueue.slice(i, i + CHUNK_SIZE);
        const fieldsToSend: Record<string, string> = {};
        chunk.forEach((entry, idx) => {
          fieldsToSend[`f_${idx}`] = entry.cleanText;
        });

        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: fieldsToSend,
              sourceLang: lang === 'en' ? 'id' : 'en',
              targetLang: lang === 'en' ? 'en' : 'id',
            }),
          });

          if (!res.ok) continue;
          const data = await res.json();
          const translatedMap: Record<string, string> = data?.translated || {};

          if (!isCancelled && data?.success) {
            const newEntries: Record<string, string> = {};
            chunk.forEach((entry, idx) => {
              const translatedCore = translatedMap[`f_${idx}`];
              if (translatedCore && translatedCore.trim() !== '') {
                const finalText = `${entry.prefix}${translatedCore.trim()}`;
                GLOBAL_TR_CACHE.set(`${lang}:${entry.originalKey}`, finalText);
                newEntries[entry.originalKey] = finalText;
              }
            });

            if (Object.keys(newEntries).length > 0) {
              setTranslatedDict((prev) => {
                const merged = { ...prev, ...newEntries };
                if (typeof window !== 'undefined') {
                  try {
                    window.sessionStorage.setItem(
                      storageKey,
                      JSON.stringify(merged)
                    );
                  } catch {
                    // Abaikan quota error
                  }
                }
                return merged;
              });
            }
          }
        } catch (err) {
          console.error('Gagal menerjemahkan konten produk:', err);
        }
      }

      if (!isCancelled) {
        setIsTranslating(false);
      }
    }

    fetchBatchTranslations();

    return () => {
      isCancelled = true;
    };
  }, [lang, product, validVariants, storageKey]);

  const resolveExactName = (idVal: unknown, enVal: unknown): string => {
    const idStr = idVal ? String(idVal).trim() : '';
    const enStr = enVal ? String(enVal).trim() : '';
    if (lang === 'en' && enStr) return enStr;
    return idStr || enStr;
  };

  const resolveText = (
    idVal: unknown,
    enVal: unknown,
    fallbackId = '',
    fallbackEn = ''
  ): string => {
    if (lang === 'en') {
      if (enVal && String(enVal).trim() !== '') return String(enVal).trim();
      if (idVal && String(idVal).trim() !== '') {
        const key = String(idVal).trim();
        return translatedDict[key] || GLOBAL_TR_CACHE.get(`en:${key}`) || key;
      }
      return fallbackEn;
    }

    if (idVal && String(idVal).trim() !== '') {
      const key = String(idVal).trim();
      return translatedDict[key] || GLOBAL_TR_CACHE.get(`id:${key}`) || key;
    }
    return fallbackId;
  };

  const resolveParagraphBlock = (
    idVal: unknown,
    enVal: unknown,
    fallbackId = '',
    fallbackEn = ''
  ): string => {
    if (lang === 'en') {
      if (enVal && String(enVal).trim() !== '') return String(enVal).trim();
      if (idVal && String(idVal).trim() !== '') {
        const lines = splitParagraphLines(idVal);
        if (lines.length > 0) {
          return lines
            .map(
              (line) =>
                translatedDict[line] || GLOBAL_TR_CACHE.get(`en:${line}`) || line
            )
            .join('\n\n');
        }
      }
      return fallbackEn;
    }

    if (idVal && String(idVal).trim() !== '') {
      const lines = splitParagraphLines(idVal);
      if (lines.length > 0) {
        return lines
          .map(
            (line) =>
              translatedDict[line] || GLOBAL_TR_CACHE.get(`id:${line}`) || line
          )
          .join('\n\n');
      }
    }
    return fallbackId;
  };

  const resolveListLines = (
    idRaw: unknown,
    enRaw: unknown,
    fallbackIdList: string[],
    fallbackEnList: string[]
  ): string[] => {
    if (lang === 'en') {
      const enLines = cleanListLines(enRaw);
      if (enLines.length > 0) return enLines;

      const idLines = cleanListLines(idRaw);
      if (idLines.length > 0) {
        return idLines.map(
          (line) =>
            translatedDict[line] || GLOBAL_TR_CACHE.get(`en:${line}`) || line
        );
      }
      return fallbackEnList;
    }

    const idLines = cleanListLines(idRaw);
    if (idLines.length > 0) {
      return idLines.map(
        (line) =>
          translatedDict[line] || GLOBAL_TR_CACHE.get(`id:${line}`) || line
      );
    }
    return fallbackIdList;
  };

  const labels = {
    id: {
      back: 'Kembali ke Katalog',
      brandTag: 'UMKM Surya Snack Banyuwangi',
      bestSellerWhyTitle: 'Kenapa Produk Ini Best Seller?',
      selectVariant: 'Pilih Menu / Varian:',
      addToCartBtn: 'Tambah ke Keranjang',
      addedBtn: 'Ditambahkan ke Keranjang',
      popupTitle: 'Ditambahkan ke Keranjang',
      popupGoCart: 'Ke Halaman Keranjang',
      popupClose: 'Lanjut Lihat Produk',
      mainProduct: 'Produk Utama',
      variantLabel: 'Varian:',
      weight: 'Berat:',
      expired: 'Expired:',
      stockAvailable: 'Tersedia',
      stockEmpty: 'Stok Habis',
      sold: 'Terjual:',
      origin: 'Asal: Banyuwangi',
      waBtn: 'Tanya Produk via WhatsApp',
      waAdmin1Btn: 'WhatsApp Admin 1',
      waAdmin2Btn: 'WhatsApp Admin 2',
      catalogBtn: 'Lihat Katalog Lainnya',
      halalBadge: '100% Halal & Tanpa Pengawet Buatan',
      infoNote:
        'Tambahkan beberapa produk ke keranjang untuk menanyakan semuanya sekaligus di WhatsApp, atau langsung tanya produk ini ke admin.',
      tabDesc: 'Deskripsi & Keunggulan',
      tabComp: 'Komposisi & Kemasan',
      tabOrder: 'Info Pemesanan',
      aboutTitle: 'Tentang Produk Ini',
      highlightsTitle: 'Keunggulan Utama',
      compTitle: 'Detail Komposisi & Standar Kemasan',
      compSub: 'Komposisi / Bahan Utama',
      pkgSub: 'Standar Kemasan',
      orderTitle: 'Cara Tanya & Pemesanan',
      relatedTitle: 'Produk Lainnya',
      viewAll: 'Lihat Semua',
      zoomText: 'Perbesar Gambar',
      noRelated: 'Belum ada produk lainnya.',
      translatingNote: 'Menyesuaikan bahasa...',
    },
    en: {
      back: 'Back to Catalog',
      brandTag: 'Banyuwangi Surya Snack MSME',
      bestSellerWhyTitle: 'Why This Product is a Best Seller?',
      selectVariant: 'Select Menu / Variant:',
      addToCartBtn: 'Add to Cart',
      addedBtn: 'Added to Cart',
      popupTitle: 'Added to Cart',
      popupGoCart: 'Go to Cart Page',
      popupClose: 'Keep Browsing',
      mainProduct: 'Main Product',
      variantLabel: 'Variant:',
      weight: 'Weight:',
      expired: 'Expired:',
      stockAvailable: 'Available',
      stockEmpty: 'Out of Stock',
      sold: 'Sold:',
      origin: 'Origin: Banyuwangi',
      waBtn: 'Ask About Product via WhatsApp',
      waAdmin1Btn: 'WhatsApp Admin 1',
      waAdmin2Btn: 'WhatsApp Admin 2',
      catalogBtn: 'Browse Other Products',
      halalBadge: '100% Halal & No Artificial Preservatives',
      infoNote:
        'Add multiple products to your cart to ask about all of them in one WhatsApp chat, or ask directly about this item.',
      tabDesc: 'Description & Highlights',
      tabComp: 'Ingredients & Packaging',
      tabOrder: 'Ordering Info',
      aboutTitle: 'About This Product',
      highlightsTitle: 'Key Highlights',
      compTitle: 'Ingredients & Packaging Standards',
      compSub: 'Ingredients / Main Elements',
      pkgSub: 'Packaging Standard',
      orderTitle: 'How to Inquire & Order',
      relatedTitle: 'Other Products',
      viewAll: 'View All',
      zoomText: 'Zoom Image',
      noRelated: 'No other products available.',
      translatingNote: 'Translating content...',
    },
  };

  const t = labels[lang as 'id' | 'en'] || labels.id;

  const baseProductName = resolveExactName(product.name, product.name_en);

  const getVariantDisplayName = (variant: ProductVariantItem): string =>
    resolveExactName(variant.name, variant.name_en);

  const activeVariantDisplayName = activeVariant
    ? getVariantDisplayName(activeVariant)
    : '';

  const activeProductName = activeVariant
    ? activeVariantDisplayName
    : baseProductName;

  const activeExpiredDate =
    (activeVariant?.expired_date && activeVariant.expired_date.trim() !== ''
      ? activeVariant.expired_date.trim()
      : null) ||
    (product.expired_date && product.expired_date.trim() !== ''
      ? product.expired_date.trim()
      : null);

  const bestSellerWhyTitle =
    lang === 'en'
      ? `Why Is ${activeProductName} a Best Seller?`
      : `Kenapa ${activeProductName} Ini Best Seller?`;

  const isBestSeller =
    Boolean(product.is_best_seller) ||
    Boolean(product.isBestSeller) ||
    Boolean(activeVariant?.is_best_seller) ||
    Boolean(activeVariant?.isBestSeller) ||
    (typeof product.badge === 'string' &&
      product.badge.trim().toLowerCase() === 'best seller');

  const rawBestSellerReason =
    (activeVariant?.best_seller_reason || activeVariant?.bestSellerReason) ||
    (product.best_seller_reason || product.bestSellerReason || '');

  const resolvedReasonText = isBestSeller
    ? resolveParagraphBlock(
        rawBestSellerReason,
        activeVariant?.best_seller_reason_en || product.best_seller_reason_en,
        '',
        ''
      )
    : '';

  const activeBestSellerReason =
    activeVariant && resolvedReasonText
      ? replaceProductNameInText(
          resolvedReasonText,
          baseProductName,
          activeVariantDisplayName
        )
      : resolvedReasonText;

  const activeBadge = resolveText(
    product.badge || (isBestSeller ? 'Best Seller' : ''),
    product.badge_en,
    isBestSeller ? 'Best Seller' : '',
    isBestSeller ? 'Best Seller' : ''
  );

  const getTranslatedCategory = (cat?: string | null): string => {
    if (!cat) return '';
    const lower = cat.trim().toLowerCase();
    if (lang === 'en') {
      if (lower === 'makanan' || lower === 'food') return 'Food';
      if (lower === 'minuman' || lower === 'beverage' || lower === 'beverages')
        return 'Beverage';
    } else {
      if (lower === 'food') return 'Makanan';
      if (lower === 'beverage' || lower === 'beverages') return 'Minuman';
    }
    return cat;
  };

  const activeDescription = activeVariant
    ? resolveParagraphBlock(
        activeVariant.description ||
          product.long_description ||
          product.description,
        activeVariant.description_en ||
          product.long_description_en ||
          product.description_en,
        'Belum ada deskripsi lengkap untuk produk ini.',
        'No detailed description available for this product.'
      )
    : resolveParagraphBlock(
        product.long_description || product.description,
        product.long_description_en || product.description_en,
        'Belum ada deskripsi lengkap untuk produk ini.',
        'No detailed description available for this product.'
      );

  const highlights = resolveListLines(
    (activeVariant && activeVariant.key_features) || product.key_features,
    (activeVariant && activeVariant.key_features_en) || product.key_features_en,
    [
      'Tanpa Bahan Pengawet Buatan.',
      'Resep Warisan Leluhur Khas Banyuwangi.',
      'Renyah, Gurih, dan Higienis.',
    ],
    [
      'No Artificial Preservatives.',
      'Authentic Ancestral Heritage Recipe of Banyuwangi.',
      'Crispy, Savory, and Hygienic.',
    ]
  );

  const ingredientLines = resolveListLines(
    (activeVariant && activeVariant.ingredients) || product.ingredients,
    (activeVariant && activeVariant.ingredients_en) || product.ingredients_en,
    [
      'Menggunakan bahan-bahan alami pilihan berkualitas tinggi tanpa pengawet buatan.',
    ],
    [
      'Using selected natural ingredients of high quality without artificial preservatives.',
    ]
  );

  const activePackaging = activeVariant
    ? resolveParagraphBlock(
        activeVariant.packaging_standard || product.packaging_standard,
        activeVariant.packaging_standard_en || product.packaging_standard_en,
        'Dikemas menggunakan kemasan mika transparan / standing pouch kedap udara yang higienis.',
        'Packed using hygienic transparent mica box / airtight standing pouch packaging.'
      )
    : resolveParagraphBlock(
        product.packaging_standard,
        product.packaging_standard_en,
        'Dikemas menggunakan kemasan mika transparan / standing pouch kedap udara yang higienis.',
        'Packed using hygienic transparent mica box / airtight standing pouch packaging.'
      );

  const orderInfoItems: [string, string][] =
    lang === 'en'
      ? [
          [
            '1. Check Product & Variant Details',
            hasVariants
              ? 'Review the product description, ingredients, and available variants before asking.'
              : 'Review the product description, ingredients, and packaging details on this page.',
          ],
          [
            '2. Collect Multiple Items in Cart',
            'Add one or more products to your cart so you can ask about all of them in a single WhatsApp message.',
          ],
          [
            '3. Confirm Availability & Details',
            'Our admin will help answer product availability, packaging, and ordering details directly in chat.',
          ],
          [
            '4. Catalog & Inquiry Flow',
            'This website formats your selected items into WhatsApp without online payment or shipping checkout.',
          ],
        ]
      : [
          [
            '1. Cek Info Produk & Varian',
            hasVariants
              ? 'Perhatikan deskripsi, komposisi, serta pilihan varian produk sebelum bertanya ke admin.'
              : 'Perhatikan deskripsi, komposisi, serta detail kemasan produk pada halaman ini.',
          ],
          [
            '2. Kumpulkan Produk di Keranjang',
            'Klik Tambah ke Keranjang untuk mengumpulkan banyak produk sekaligus sebelum mengirim satu pesan WhatsApp.',
          ],
          [
            '3. Tanya Stok & Detail Produk',
            'Admin akan membantu menjawab informasi ketersediaan produk, kemasan, dan pemesanan langsung di WhatsApp.',
          ],
          [
            '4. Alur Tanya Tanpa Checkout Online',
            'Halaman keranjang & checkout menyusun daftar pertanyaan produk ke WhatsApp tanpa pembayaran/ongkir di web.',
          ],
        ];

  const fallbackImage =
    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800';
  const mainProductImage =
    product.image_url && product.image_url.trim() !== ''
      ? product.image_url
      : fallbackImage;

  const variantImages = validVariants
    .map((v: ProductVariantItem) => v.image_url)
    .filter((img): img is string => Boolean(img && img.trim() !== ''));

  const images: string[] = Array.from(
    new Set([mainProductImage, ...variantImages])
  );

  const [selectedImage, setSelectedImage] = useState<number>(0);
  const [hoveredImageUrl, setHoveredImageUrl] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    'deskripsi' | 'komposisi' | 'pemesanan'
  >('deskripsi');

  const formatRupiah = (price: number | null | undefined): string =>
    price === null || price === undefined
      ? lang === 'en'
        ? 'Contact for price'
        : 'Hubungi untuk harga'
      : `Rp ${price.toLocaleString('id-ID')}`;

  const handleAddToCart = () => {
    const qtyToAdd = Math.max(1, quantity);
    const resolvedPrice = currentPrice ?? 0;
    const resolvedImage =
      (activeVariant?.image_url && activeVariant.image_url.trim() !== ''
        ? activeVariant.image_url
        : null) || mainProductImage;
    const resolvedVariant = activeVariant ? activeVariantDisplayName : undefined;

    const cartProduct = {
      ...product,
      name: baseProductName,
      price: resolvedPrice,
      image_url: resolvedImage,
      selectedVariant: resolvedVariant,
    };

    addToCart(cartProduct as any, qtyToAdd);
    setAddedFeedback(true);
    setAddedPopup({
      name: baseProductName,
      variant: resolvedVariant,
      quantity: qtyToAdd,
      price: resolvedPrice,
      image: resolvedImage,
    });
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleAskWhatsApp = (targetPhone: string) => {
    const cleanPhone = formatWaNumber(targetPhone || waNumbers.wa1);
    const variantInfo =
      activeVariant && activeVariantDisplayName !== baseProductName
        ? ` (${t.variantLabel} ${activeVariantDisplayName})`
        : '';
    const text =
      lang === 'en'
        ? `Hello Admin Surya Snack, I would like to ask about *${activeProductName}${variantInfo}* — ${quantity} pcs (${formatRupiah(currentPrice)}). Thank you!`
        : `Halo Admin Surya Snack, saya ingin bertanya mengenai *${activeProductName}${variantInfo}* — ${quantity} pcs (${formatRupiah(currentPrice)}). Terima kasih!`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  const hasSecondWa = Boolean(
    waNumbers.wa2 && formatWaNumber(waNumbers.wa2).length >= 8
  );

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [zoomOpen]);

  useEffect(() => {
    if (!addedPopup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddedPopup(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [addedPopup]);

  const activeDisplayImage =
    hoveredImageUrl ||
    (activeVariant?.image_url && activeVariant.image_url.trim() !== ''
      ? activeVariant.image_url
      : null) ||
    images[selectedImage] ||
    mainProductImage;

  return (
    <div className="min-h-screen bg-white text-[#4A0810] font-['Inter',sans-serif] selection:bg-[#4A0810] selection:text-white antialiased overflow-x-hidden">
      <div className="mx-auto w-full max-w-280 px-4 sm:px-6 pb-20 pt-20 sm:pt-24">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/katalog"
            className="group inline-flex items-center gap-2 min-h-10.5 rounded-xl border border-[#4A0810]/25 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0810] shadow-2xs transition-all duration-200 hover:bg-[#4A0810] hover:text-white"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>{t.back}</span>
          </Link>

          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#4A0810]/25 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#4A0810] shrink-0" />
            <span className="text-xs font-semibold text-[#4A0810]">
              {t.brandTag}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start bg-white rounded-2xl border border-[#4A0810]/25 p-5 sm:p-8 shadow-xs">
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-[#4A0810]/20 bg-stone-50"
            >
              <Image
                src={activeDisplayImage}
                alt={activeProductName}
                fill
                unoptimized
                priority
                className="object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <span className="bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[#4A0810] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs absolute">
                <FontAwesomeIcon
                  icon={faMagnifyingGlassPlus}
                  className="h-3.5 w-3.5"
                />
                <span>{t.zoomText}</span>
              </span>
            </button>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => {
                  const isMainImage = idx === 0;
                  const isSelected = isMainImage
                    ? selectedVariantIndex === -1 && hoveredImageUrl === null
                    : selectedVariantIndex === idx - 1 &&
                      hoveredImageUrl === null;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (isMainImage) {
                          setSelectedVariantIndex(-1);
                        } else {
                          setSelectedVariantIndex(idx - 1);
                        }
                        setSelectedImage(idx);
                        setHoveredImageUrl(null);
                      }}
                      className={`relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#4A0810] ring-2 ring-[#4A0810]/20'
                          : 'border-[#4A0810]/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={img}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-5 min-w-0">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {activeBadge && (
                  <span className="bg-[#4A0810] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-2xs">
                    {activeBadge}
                  </span>
                )}
                {product.category && (
                  <span className="bg-white text-[#4A0810] border border-[#4A0810]/25 text-xs font-semibold px-3 py-1 rounded-full">
                    {getTranslatedCategory(product.category)}
                  </span>
                )}
                {isTranslating && (
                  <span className="text-xs font-medium text-[#4A0810]/70 animate-pulse">
                    {t.translatingNote}
                  </span>
                )}
              </div>

              <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[32px] font-extrabold text-[#4A0810] leading-[1.2] tracking-tight wrap-break-word">
                {activeProductName}
              </h1>

              {isBestSeller && activeBestSellerReason && (
                <div className="bg-white border border-[#4A0810]/25 rounded-xl p-3.5 sm:p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A0810]">
                    <FontAwesomeIcon
                      icon={faAward}
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span>{bestSellerWhyTitle}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A0810]/85 leading-relaxed whitespace-pre-line">
                    {activeBestSellerReason}
                  </p>
                </div>
              )}

              <div className="text-xl sm:text-2xl font-extrabold text-[#4A0810] bg-white px-4 py-3 rounded-xl border border-[#4A0810]/20 flex flex-wrap items-center justify-between gap-2">
                <span>{formatRupiah(currentPrice)}</span>
                {hasVariants && (
                  <span className="text-xs font-semibold text-[#4A0810] bg-stone-50 px-3 py-1 rounded-full border border-[#4A0810]/20">
                    {activeVariant
                      ? `${t.variantLabel} ${activeVariantDisplayName}`
                      : t.mainProduct}
                  </span>
                )}
              </div>
            </div>

            {hasVariants && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#4A0810] flex items-center gap-2">
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      className="text-[#4A0810]"
                    />
                    <span>{t.selectVariant}</span>
                  </label>
                  <span className="text-xs font-semibold text-[#4A0810] bg-white px-2.5 py-0.5 rounded-full border border-[#4A0810]/20">
                    {activeVariant ? activeVariantDisplayName : t.mainProduct}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredImageUrl(mainProductImage)}
                    onMouseLeave={() => setHoveredImageUrl(null)}
                    onClick={() => {
                      setSelectedVariantIndex(-1);
                      setSelectedImage(0);
                      setHoveredImageUrl(null);
                    }}
                    className={`relative min-h-10.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                      selectedVariantIndex === -1
                        ? 'border-[#4A0810] bg-[#4A0810] text-white shadow-2xs'
                        : 'border-[#4A0810]/25 bg-white text-[#4A0810] hover:border-[#4A0810] hover:bg-stone-50'
                    }`}
                  >
                    <div className="relative w-6 h-6 rounded-md overflow-hidden shrink-0 border border-black/10 bg-white">
                      <img
                        src={mainProductImage}
                        alt={t.mainProduct}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span>{t.mainProduct}</span>
                    <span className="text-[11px] opacity-85">
                      ({formatRupiah(product.price)})
                    </span>
                    {selectedVariantIndex === -1 && (
                      <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                    )}
                  </button>

                  {validVariants.map(
                    (variant: ProductVariantItem, idx: number) => {
                      const isSelected = selectedVariantIndex === idx;
                      const translatedName = getVariantDisplayName(variant);

                      return (
                        <button
                          key={variant.id || idx}
                          type="button"
                          onMouseEnter={() => {
                            if (variant.image_url)
                              setHoveredImageUrl(variant.image_url);
                          }}
                          onMouseLeave={() => {
                            setHoveredImageUrl(null);
                          }}
                          onClick={() => {
                            setSelectedVariantIndex(idx);
                            setHoveredImageUrl(null);
                          }}
                          className={`relative min-h-10.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                            isSelected
                              ? 'border-[#4A0810] bg-[#4A0810] text-white shadow-2xs'
                              : 'border-[#4A0810]/25 bg-white text-[#4A0810] hover:border-[#4A0810] hover:bg-stone-50'
                          }`}
                        >
                          {variant.image_url && (
                            <div className="relative w-6 h-6 rounded-md overflow-hidden shrink-0 border border-black/10 bg-white">
                              <img
                                src={variant.image_url}
                                alt={translatedName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <span>{translatedName}</span>
                          <span className="text-[11px] opacity-85">
                            ({formatRupiah(variant.price)})
                          </span>

                          {isSelected && (
                            <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 py-2 text-xs sm:text-sm font-medium text-[#4A0810]">
              {product.weight && (
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faWeightHanging}
                    className="text-[#4A0810] shrink-0"
                  />
                  <span>
                    {t.weight} {product.weight}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <FontAwesomeIcon
                  icon={faBoxOpen}
                  className="text-[#4A0810] shrink-0"
                />
                <span>
                  {(currentStock ?? 0) > 0
                    ? `${currentStock} ${t.stockAvailable}`
                    : t.stockEmpty}
                </span>
              </div>
              {activeExpiredDate && (
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faCalendarCheck}
                    className="text-[#4A0810] shrink-0"
                  />
                  <span>
                    {t.expired} {activeExpiredDate}
                  </span>
                </div>
              )}
              {(product.sales ?? 0) > 0 && (
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faFire}
                    className="text-[#4A0810] shrink-0"
                  />
                  <span>
                    {t.sold} {product.sales}+ pcs
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className="text-[#4A0810] shrink-0"
                />
                <span>{t.origin}</span>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="inline-flex items-center justify-between rounded-xl border border-[#4A0810]/25 bg-white px-2 h-11 sm:w-36 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4A0810] hover:bg-stone-100 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faMinus} className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold text-[#4A0810]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Tambah jumlah"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4A0810] hover:bg-stone-100 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 min-h-11 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] ${
                    addedFeedback
                      ? 'bg-[#15803D] hover:bg-[#166534]'
                      : 'bg-[#4A0810] hover:bg-[#32040A]'
                  }`}
                >
                  <FontAwesomeIcon
                    icon={addedFeedback ? faCheck : faCartPlus}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>{addedFeedback ? t.addedBtn : t.addToCartBtn}</span>
                </button>
              </div>

              {hasSecondWa ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleAskWhatsApp(waNumbers.wa1)}
                    className="group flex w-full min-h-10.5 items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] shadow-2xs transition-all cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={faWhatsapp}
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    />
                    <span>{t.waAdmin1Btn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAskWhatsApp(waNumbers.wa2)}
                    className="group flex w-full min-h-10.5 items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] shadow-2xs transition-all cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={faWhatsapp}
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                    />
                    <span>{t.waAdmin2Btn}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleAskWhatsApp(waNumbers.wa1)}
                  className="group flex w-full min-h-10.5 items-center justify-center gap-2.5 rounded-xl py-2.5 px-5 text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] shadow-2xs transition-all cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={faWhatsapp}
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />
                  <span>{t.waBtn}</span>
                </button>
              )}

              <Link
                href="/katalog"
                className="group flex w-full min-h-10.5 items-center justify-center gap-2 rounded-xl py-2.5 px-5 text-xs sm:text-sm font-semibold text-[#4A0810] bg-white hover:bg-[#4A0810] hover:text-white border border-[#4A0810] active:scale-[0.99] transition-all cursor-pointer"
              >
                <span>{t.catalogBtn}</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-[#4A0810]/20 space-y-2 text-xs text-[#4A0810]/85">
              <div className="flex items-center gap-2 font-semibold text-[#4A0810]">
                <FontAwesomeIcon
                  icon={faShieldHeart}
                  className="text-[#4A0810] shrink-0"
                />
                <span>{t.halalBadge}</span>
              </div>
              <p className="leading-relaxed">{t.infoNote}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl border border-[#4A0810]/25 p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('deskripsi')}
              className={`min-h-10.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'deskripsi'
                  ? 'bg-[#4A0810] text-white shadow-2xs'
                  : 'bg-white text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] hover:bg-stone-50'
              }`}
            >
              {t.tabDesc}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('komposisi')}
              className={`min-h-10.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'komposisi'
                  ? 'bg-[#4A0810] text-white shadow-2xs'
                  : 'bg-white text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] hover:bg-stone-50'
              }`}
            >
              {t.tabComp}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pemesanan')}
              className={`min-h-10.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'pemesanan'
                  ? 'bg-[#4A0810] text-white shadow-2xs'
                  : 'bg-white text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] hover:bg-stone-50'
              }`}
            >
              {t.tabOrder}
            </button>
          </div>

          <div className="min-h-40">
            {activeTab === 'deskripsi' && (
              <div className="space-y-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
                    <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-bold text-[#4A0810]">
                      {t.aboutTitle}
                    </h3>
                    {hasVariants && (
                      <span className="text-xs font-semibold text-[#4A0810] bg-stone-50 px-3 py-1 rounded-full border border-[#4A0810]/20">
                        {activeVariant
                          ? `${t.variantLabel} ${activeVariantDisplayName}`
                          : t.mainProduct}
                      </span>
                    )}
                  </div>
                  <div className="text-[#4A0810]/85 text-sm sm:text-[15px] leading-[1.65] whitespace-pre-line">
                    {activeDescription}
                  </div>
                </div>

                <div className="pt-2 space-y-3.5">
                  <h4 className="font-['Plus_Jakarta_Sans',sans-serif] text-base sm:text-lg font-bold text-[#4A0810]">
                    {t.highlightsTitle}
                  </h4>

                  <div className="space-y-2.5">
                    {highlights.map((item: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#4A0810]"
                      >
                        <FontAwesomeIcon
                          icon={faHeart}
                          className="text-[#4A0810] mt-1 shrink-0 text-xs"
                        />
                        <p className="leading-relaxed flex-1">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'komposisi' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-bold text-[#4A0810]">
                    {t.compTitle}
                  </h3>
                  {hasVariants && (
                    <span className="text-xs font-semibold text-[#4A0810] bg-stone-50 px-3 py-1 rounded-full border border-[#4A0810]/20">
                      {activeVariant
                        ? `${t.variantLabel} ${activeVariantDisplayName}`
                        : t.mainProduct}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-[#4A0810]/20 space-y-3">
                    <h4 className="font-['Plus_Jakarta_Sans',sans-serif] text-base sm:text-lg font-bold text-[#4A0810]">
                      {t.compSub}
                    </h4>

                    <div className="space-y-2.5">
                      {ingredientLines.map((item: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#4A0810]"
                        >
                          <FontAwesomeIcon
                            icon={faHeart}
                            className="text-[#4A0810] mt-1 shrink-0 text-xs"
                          />
                          <p className="leading-relaxed flex-1">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-[#4A0810]/20 space-y-3">
                    <h4 className="font-['Plus_Jakarta_Sans',sans-serif] text-base sm:text-lg font-bold text-[#4A0810]">
                      {t.pkgSub}
                    </h4>

                    <p className="text-sm text-[#4A0810]/85 whitespace-pre-line leading-relaxed">
                      {activePackaging}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pemesanan' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-bold text-[#4A0810]">
                    {t.orderTitle}
                  </h3>
                  {hasVariants && (
                    <span className="text-xs font-semibold text-[#4A0810] bg-stone-50 px-3 py-1 rounded-full border border-[#4A0810]/20">
                      {activeVariant
                        ? `${t.variantLabel} ${activeVariantDisplayName}`
                        : t.mainProduct}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {orderInfoItems.map(([title, desc], idx) => (
                    <div
                      key={idx}
                      className="bg-white p-5 rounded-xl border border-[#4A0810]/20 space-y-1.5"
                    >
                      <h4 className="font-bold text-sm text-[#4A0810]">
                        {title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#4A0810]/80 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl sm:text-2xl font-bold text-[#4A0810]">
              {t.relatedTitle}
            </h3>
            <Link
              href="/katalog"
              className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4A0810] hover:text-[#32040A] transition"
            >
              <span>{t.viewAll}</span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5">
            {relatedProducts && relatedProducts.length > 0 ? (
              relatedProducts.map((item: ProductDetailData) => {
                const relatedName = resolveExactName(item.name, item.name_en);
                return (
                  <Link
                    key={item.id}
                    href={`/katalog/${item.slug || item.id}`}
                    className="group bg-white rounded-2xl border border-[#4A0810]/20 overflow-hidden shadow-2xs hover:shadow-[0_14px_28px_-12px_rgba(74,8,16,0.2)] hover:border-[#4A0810]/45 transition-all duration-300 flex flex-col justify-between min-w-0"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-stone-100">
                      <Image
                        src={
                          item.image_url ||
                          'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800'
                        }
                        alt={relatedName}
                        fill
                        unoptimized
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 sm:p-4 bg-white space-y-1">
                      <h4 className="font-semibold text-xs sm:text-sm text-[#4A0810] line-clamp-1 group-hover:text-[#32040A] transition">
                        {relatedName}
                      </h4>
                      <p className="text-xs sm:text-sm font-bold text-[#4A0810]">
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                  </Link>
                );
              })
            ) : (
              <p className="text-xs sm:text-sm text-[#4A0810]/75 col-span-full">
                {t.noRelated}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* POPUP KECIL PRODUK YANG BARU DITAMBAHKAN */}
      {addedPopup && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl border border-[#4A0810]/25 bg-white p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-stone-100">
            <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
              <FontAwesomeIcon icon={faShoppingBag} className="h-3.5 w-3.5" />
              <span>{t.popupTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setAddedPopup(null)}
              aria-label="Tutup popup"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 hover:text-[#4A0810]"
            >
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href="/keranjang"
            onClick={() => setAddedPopup(null)}
            className="mt-3 flex items-center gap-3 rounded-xl bg-stone-50 p-2.5 transition hover:bg-stone-100"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white">
              <Image
                src={addedPopup.image}
                alt={addedPopup.name}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs sm:text-sm font-bold text-[#4A0810]">
                {addedPopup.name}
              </p>
              {addedPopup.variant && (
                <p className="truncate text-[11px] font-medium text-[#9A5D0A]">
                  {t.variantLabel} {addedPopup.variant}
                </p>
              )}
              <p className="text-xs font-semibold text-[#4A0810]/85">
                {addedPopup.quantity} pcs × {formatRupiah(addedPopup.price)}
              </p>
            </div>
          </Link>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddedPopup(null)}
              className="flex-1 min-h-9.5 cursor-pointer rounded-xl border border-[#4A0810]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#4A0810] hover:bg-stone-50"
            >
              {t.popupClose}
            </button>
            <Link
              href="/keranjang"
              onClick={() => setAddedPopup(null)}
              className="flex-1 min-h-9.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#4A0810] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#32040A]"
            >
              <span>{t.popupGoCart}</span>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {zoomOpen && (
        <div
          role="dialog"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs sm:p-8"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer transition"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>
          <div
            className="relative h-[75vh] w-full max-w-4xl"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <Image
              src={activeDisplayImage}
              alt={activeProductName}
              fill
              unoptimized
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}