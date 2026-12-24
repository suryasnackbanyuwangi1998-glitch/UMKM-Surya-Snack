// src/components/ProductCard.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '@/context/LanguageContext';

export interface ProductCardItem {
  id: string;
  slug?: string;
  name: string;
  category?: string | null;
  price?: number | null;
  image_url?: string | null;
  description?: string | null;
  weight?: string | null;
  badge?: string | null;
  is_best_seller?: boolean | null;
}

interface ProductCardProps {
  product: ProductCardItem;
  index?: number;
  detailLabel?: string;
}

export default function ProductCard({
  product,
  detailLabel,
}: ProductCardProps) {
  const { lang } = useLanguage();

  const href = `/katalog/${product.slug || product.id}`;
  const imageSrc =
    product.image_url && product.image_url.trim() !== ''
      ? product.image_url
      : 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800';

  const priceText =
    product.price === null || product.price === undefined
      ? lang === 'en'
        ? 'Contact for price'
        : 'Hubungi untuk harga'
      : `Rp ${product.price.toLocaleString('id-ID')}`;

  const resolvedDetailLabel =
    detailLabel && detailLabel.trim() !== ''
      ? detailLabel.trim()
      : lang === 'en'
        ? 'View Details'
        : 'Lihat Detail';

  const isBestSeller =
    Boolean(product.is_best_seller) ||
    (typeof product.badge === 'string' &&
      product.badge.trim().toLowerCase() === 'best seller');

  const badgeText =
    product.badge && product.badge.trim() !== ''
      ? product.badge.trim()
      : isBestSeller
        ? 'Best Seller'
        : '';

  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-2xl border border-[#4A0810]/20 bg-white overflow-hidden shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-[#4A0810]/45 hover:shadow-[0_14px_28px_-12px_rgba(74,8,16,0.2)] min-w-0"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-stone-100">
        {badgeText && (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#4A0810] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-amber-200 shadow-2xs">
            {badgeText}
          </span>
        )}
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5 space-y-3">
        <div className="space-y-1.5">
          <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm sm:text-base font-bold text-[#4A0810] line-clamp-2 min-h-9 sm:min-h-10 wrap-break-word leading-snug group-hover:text-[#32040A] transition-colors">
            {product.name}
          </h3>

          <p className="font-['Plus_Jakarta_Sans',sans-serif] text-sm sm:text-lg font-extrabold text-[#4A0810]">
            {priceText}
          </p>
        </div>

        <div className="pt-1">
          <span className="inline-flex w-full min-h-10.5 items-center justify-center gap-1.5 rounded-xl border border-[#4A0810]/25 bg-white px-3 py-2 text-xs font-semibold text-[#4A0810] transition-colors duration-200 group-hover:bg-[#4A0810] group-hover:text-white group-hover:border-[#4A0810]">
            <span>{resolvedDetailLabel}</span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}