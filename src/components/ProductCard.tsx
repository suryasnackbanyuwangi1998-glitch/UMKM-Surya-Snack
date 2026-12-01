// src/components/ProductCard.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward } from '@fortawesome/free-solid-svg-icons';
import { formatRupiah } from '@/lib/products';
import { useLanguage } from '@/context/LanguageContext';
import type { Product } from '@/types';

interface ProductWithBestSeller extends Product {
  images?: string[] | string | null;
  is_best_seller?: boolean | null;
  isBestSeller?: boolean | null;
  best_seller_reason?: string | null;
  bestSellerReason?: string | null;
}

interface ProductCardProps {
  product: ProductWithBestSeller;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { lang } = useLanguage();

  let displayImage = product.image_url;
  if (!displayImage && Array.isArray(product.images) && product.images.length > 0) {
    displayImage = product.images[0];
  } else if (!displayImage && typeof product.images === 'string') {
    displayImage = product.images;
  }

  const finalImage =
    displayImage ||
    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=400';

  const productIdentifier = product.slug || product.id;

  const isBestSeller =
    Boolean(product.is_best_seller) ||
    Boolean(product.isBestSeller) ||
    (typeof product.badge === 'string' &&
      product.badge.trim().toLowerCase() === 'best seller');

  const bestSellerReason = isBestSeller
    ? (product.best_seller_reason || product.bestSellerReason || '').trim()
    : '';

  return (
    <div className="group bg-white rounded-[16px] border border-[#4A0810]/20 overflow-hidden shadow-2xs hover:shadow-[0_14px_28px_-12px_rgba(74,8,16,0.2)] hover:border-[#4A0810]/45 transition-all duration-300 flex flex-col font-['Inter',sans-serif] min-w-0">
      {/* Gambar Produk */}
      <Link
        href={`/katalog/${productIdentifier}`}
        className="relative w-full aspect-square overflow-hidden bg-stone-100 block"
      >
        <Image
          src={finalImage}
          alt={product.name || 'Produk'}
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 bg-[#4A0810] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-2xs">
            {product.badge}
          </span>
        )}
      </Link>

      {/* Informasi Produk & Tombol Detail */}
      <div className="p-3 sm:p-4 flex flex-col grow gap-2.5 sm:gap-3 bg-white">
        <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-semibold text-[#4A0810] group-hover:text-[#32040A] transition-colors text-xs sm:text-sm line-clamp-2 leading-snug min-h-[2.25rem] sm:min-h-[2.5rem] break-words">
          {product.name}
        </h3>

        {bestSellerReason && (
          <div className="bg-white border border-[#4A0810]/20 rounded-[10px] px-2.5 py-2 text-[11px] text-[#4A0810]/80 leading-snug">
            <span className="font-semibold text-[#4A0810] inline-flex items-center gap-1 mr-1">
              <FontAwesomeIcon icon={faAward} className="w-3 h-3 shrink-0" />
              <span>{lang === 'en' ? 'Best Seller:' : 'Best Seller:'}</span>
            </span>
            <span className="line-clamp-2">{bestSellerReason}</span>
          </div>
        )}

        <p className="text-[#4A0810] font-bold text-sm sm:text-base mt-auto">
          {formatRupiah(product.price)}
        </p>

        <div className="pt-2 border-t border-stone-200">
          <Link
            href={`/katalog/${productIdentifier}`}
            className="w-full min-h-[42px] flex items-center justify-center border border-[#4A0810] text-[#4A0810] hover:bg-[#4A0810] hover:text-white active:scale-[0.99] font-semibold py-2 px-3 rounded-[10px] text-xs sm:text-sm transition-all duration-200 cursor-pointer"
          >
            {lang === 'en' ? 'Details' : 'Detail'}
          </Link>
        </div>
      </div>
    </div>
  );
}