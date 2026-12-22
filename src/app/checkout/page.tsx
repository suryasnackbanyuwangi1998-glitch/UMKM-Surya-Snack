// src/app/checkout/page.tsx
'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  faArrowLeft,
  faClipboardCheck,
  faLocationDot,
  faNoteSticky,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { getProductById, formatRupiah } from '@/lib/products';
import { useCart, type CartItem } from '@/context/CartProvider';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

function formatWaNumber(num: string): string {
  let clean = num.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  return clean;
}

function CheckoutContent() {
  const { cart, totalPrice, totalItems } = useCart();
  const { lang } = useLanguage();
  const searchParams = useSearchParams();

  const productId = searchParams.get('product_id');
  const qtyParam = searchParams.get('qty');
  const initialName = searchParams.get('name') || '';
  const initialAddress = searchParams.get('address') || '';

  const [fallbackProduct, setFallbackProduct] = useState<Product | null>(null);
  const [loadingFallback, setLoadingFallback] = useState(Boolean(productId));

  const [customerName, setCustomerName] = useState(initialName);
  const [deliveryLocation, setDeliveryLocation] = useState(initialAddress);
  const [note, setNote] = useState('');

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

  useEffect(() => {
    let isMounted = true;

    async function fetchFallback() {
      if (cart.length > 0 || !productId) {
        setLoadingFallback(false);
        return;
      }
      const data = await getProductById(productId);
      if (isMounted) {
        setFallbackProduct(data);
        setLoadingFallback(false);
      }
    }

    fetchFallback();
    return () => {
      isMounted = false;
    };
  }, [cart.length, productId]);

  const checkoutItems: CartItem[] = useMemo(() => {
    if (cart.length > 0) return cart;
    if (fallbackProduct) {
      const parsedQty = Math.max(1, parseInt(qtyParam || '1', 10) || 1);
      return [{ product: fallbackProduct, quantity: parsedQty }];
    }
    return [];
  }, [cart, fallbackProduct, qtyParam]);

  const computedTotalItems = useMemo(
    () =>
      cart.length > 0
        ? totalItems
        : checkoutItems.reduce((sum, item) => sum + item.quantity, 0),
    [cart, totalItems, checkoutItems]
  );

  const computedTotalPrice = useMemo(
    () =>
      cart.length > 0
        ? totalPrice
        : checkoutItems.reduce(
            (sum, item) => sum + (item.product.price || 0) * item.quantity,
            0
          ),
    [cart, totalPrice, checkoutItems]
  );

  if (loadingFallback) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] font-sans">
        <p className="text-xs font-bold text-gray-500 animate-pulse">
          Memuat Detail Daftar Produk...
        </p>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] font-sans p-4 space-y-4 text-center">
        <h2 className="text-lg font-serif font-bold text-[#3b0912]">
          {lang === 'en'
            ? 'No Selected Products Found'
            : 'Belum Ada Produk Dipilih'}
        </h2>
        <div className="flex items-center gap-3">
          <Link
            href="/keranjang"
            className="border border-[#3b0912] text-[#3b0912] font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider"
          >
            {lang === 'en' ? 'Open Cart' : 'Ke Keranjang'}
          </Link>
          <Link
            href="/katalog"
            className="bg-[#3b0912] text-amber-200 font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider"
          >
            {lang === 'en' ? 'Back to Catalog' : 'Kembali ke Katalog'}
          </Link>
        </div>
      </div>
    );
  }

  const handleSendToWhatsApp = (targetPhone: string) => {
    const cleanPhone = formatWaNumber(targetPhone || waNumbers.wa1);

    let message =
      lang === 'en'
        ? `*PRODUCT INQUIRY SUMMARY - SURYA SNACK*\n\n`
        : `*KONFIRMASI DAFTAR TANYA PRODUK - SURYA SNACK*\n\n`;

    if (customerName.trim()) {
      message +=
        lang === 'en'
          ? `👤 *Name:* ${customerName.trim()}\n`
          : `👤 *Nama Pembeli:* ${customerName.trim()}\n`;
    }
    if (deliveryLocation.trim()) {
      message +=
        lang === 'en'
          ? `📍 *District/City:* ${deliveryLocation.trim()}\n`
          : `📍 *Alamat/Kecamatan:* ${deliveryLocation.trim()}\n`;
    }
    if (note.trim()) {
      message +=
        lang === 'en'
          ? `📝 *Note:* ${note.trim()}\n`
          : `📝 *Catatan:* ${note.trim()}\n`;
    }

    message +=
      lang === 'en'
        ? `\n📦 *Selected Products (${computedTotalItems} pcs):*\n`
        : `\n📦 *Daftar Produk (${computedTotalItems} pcs):*\n`;
    message += `-----------------------------------\n`;

    checkoutItems.forEach((item, index) => {
      const priceVal = item.product.price || 0;
      const itemTotal = priceVal * item.quantity;
      const variantText = item.product.selectedVariant
        ? ` (${item.product.selectedVariant})`
        : '';

      message += `${index + 1}. *${item.product.name}${variantText}*\n`;
      message +=
        lang === 'en'
          ? `   └ Qty: ${item.quantity} pcs x ${formatRupiah(priceVal)} = *${formatRupiah(itemTotal)}*\n`
          : `   └ Jumlah: ${item.quantity} pcs x ${formatRupiah(priceVal)} = *${formatRupiah(itemTotal)}*\n`;
    });

    message += `-----------------------------------\n`;
    message +=
      lang === 'en'
        ? `💰 *ESTIMATED TOTAL:* *${formatRupiah(computedTotalPrice)}*\n\n`
        : `💰 *ESTIMASI TOTAL:* *${formatRupiah(computedTotalPrice)}*\n\n`;
    message +=
      lang === 'en'
        ? `Hello Admin Surya Snack, please share availability, flavors, and details for the items above. Thank you!`
        : `Halo Admin Surya Snack, mohon info ketersediaan, varian rasa, dan detail produk-produk di atas ya. Terima kasih!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  };

  const hasSecondWa = Boolean(
    waNumbers.wa2 && formatWaNumber(waNumbers.wa2).length >= 8
  );

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D241E] font-serif pt-28 pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/keranjang"
            className="inline-flex items-center gap-2 text-xs font-sans font-bold text-[#5c0f1c] hover:underline uppercase tracking-wider"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>
              {lang === 'en' ? 'Edit Cart / Back' : 'Ubah Keranjang / Kembali'}
            </span>
          </Link>
          <span className="text-xs font-sans uppercase tracking-widest text-gray-400 font-bold hidden sm:block">
            ✦ {lang === 'en' ? 'Multi-Item Inquiry Summary' : 'Ringkasan Tanya Banyak Produk'} ✦
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#3b0912] flex items-center gap-3">
          <FontAwesomeIcon icon={faClipboardCheck} className="text-amber-600" />
          <span>
            {lang === 'en'
              ? 'Confirm Product Inquiry Details'
              : 'Konfirmasi Detail Daftar Produk'}
          </span>
        </h1>

        <div className="bg-white rounded-3xl border border-amber-900/10 p-6 sm:p-8 shadow-sm space-y-6 font-sans">
          <div>
            <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-3">
              1. {lang === 'en' ? 'Items Summary' : 'Ringkasan Item'} ({computedTotalItems} pcs)
            </h2>
            <div className="space-y-2.5">
              {checkoutItems.map((item, idx) => {
                const priceVal = item.product.price || 0;
                const itemTotal = priceVal * item.quantity;
                const displayImg =
                  item.product.image_url ||
                  (Array.isArray(item.product.images) ? item.product.images[0] : null) ||
                  'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=400';

                return (
                  <div
                    key={`${item.product.id}-${item.product.selectedVariant || 'utama'}-${idx}`}
                    className="flex items-center gap-4 bg-amber-50/50 p-4 rounded-2xl border border-amber-900/5"
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0">
                      <Image
                        src={displayImg}
                        alt={item.product.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-sm truncate">
                        {item.product.name}
                      </h3>
                      {item.product.selectedVariant && (
                        <p className="text-[11px] text-[#9A5D0A] font-semibold">
                          {lang === 'en' ? 'Variant' : 'Varian'}: {item.product.selectedVariant}
                        </p>
                      )}
                      <p className="text-xs text-[#5c0f1c] font-bold mt-0.5">
                        {formatRupiah(priceVal)} / pcs
                      </p>
                      <p className="text-xs font-extrabold text-gray-700 mt-0.5">
                        {lang === 'en' ? 'Qty' : 'Kuantitas'}:{' '}
                        <span className="text-[#5c0f1c]">{item.quantity} pcs</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">
                        Subtotal
                      </span>
                      <span className="font-serif font-black text-sm text-[#3b0912]">
                        {formatRupiah(itemTotal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-gray-100">
            <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">
              2. {lang === 'en' ? 'Optional Details & Notes' : 'Data & Catatan Opsional'}
            </h2>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faUser} className="text-[#5c0f1c]" />
                <span>
                  {lang === 'en' ? 'Your Name (Optional)' : 'Nama Lengkap Anda (Opsional)'}
                </span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={lang === 'en' ? 'e.g. Mrs. Rahma' : 'Contoh: Ibu Rahma'}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#5c0f1c]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faLocationDot} className="text-[#5c0f1c]" />
                <span>
                  {lang === 'en' ? 'District / City' : 'Lokasi / Alamat Pengiriman'}
                </span>
              </label>
              <input
                type="text"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                placeholder={
                  lang === 'en' ? 'e.g. Giri, Banyuwangi' : 'Contoh: Kec. Giri, Banyuwangi Kota'
                }
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#5c0f1c]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center gap-1.5">
                <FontAwesomeIcon icon={faNoteSticky} className="text-[#5c0f1c]" />
                <span>{lang === 'en' ? 'Optional Note' : 'Catatan Opsional'}</span>
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Ask about stock, flavors, or store pickup.'
                    : 'Contoh: Tanya stok, varian rasa, atau ambil langsung di toko.'
                }
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#5c0f1c]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-600">
                {lang === 'en' ? 'Estimated Product Total' : 'Total Estimasi Harga Produk'}
              </span>
              <span className="font-serif font-black text-xl text-[#5c0f1c]">
                {formatRupiah(computedTotalPrice)}
              </span>
            </div>

            {hasSecondWa ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSendToWhatsApp(waNumbers.wa1)}
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer active:scale-95"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
                  <span>
                    {lang === 'en' ? 'Send to WA Admin 1' : 'Kirim ke WA Admin 1'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendToWhatsApp(waNumbers.wa2)}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer active:scale-95"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
                  <span>
                    {lang === 'en' ? 'Send to WA Admin 2' : 'Kirim ke WA Admin 2'}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleSendToWhatsApp(waNumbers.wa1)}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2.5 text-xs uppercase tracking-wider cursor-pointer active:scale-95"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="text-xl" />
                <span>
                  {lang === 'en'
                    ? 'SEND INQUIRY VIA WHATSAPP'
                    : 'KIRIM DAFTAR TANYA VIA WHATSAPP'}
                </span>
              </button>
            )}

            <p className="text-[10px] text-center text-gray-400">
              {lang === 'en'
                ? 'All selected products will be formatted automatically into one WhatsApp message.'
                : 'Semua produk pilihan akan otomatis disusun menjadi satu pesan WhatsApp.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-32 text-center text-xs font-bold text-gray-500">
          Memuat...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}