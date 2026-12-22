// src/app/keranjang/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  faTrash,
  faPlus,
  faMinus,
  faArrowLeft,
  faArrowRight,
  faShoppingBag,
  faStore,
  faFileInvoice,
  faXmark,
  faCartPlus,
} from '@fortawesome/free-solid-svg-icons';
import { useCart, type CartItem } from '@/context/CartProvider';
import { useLanguage } from '@/context/LanguageContext';
import { formatRupiah } from '@/lib/products';
import { supabase } from '@/lib/supabase';

function formatWaNumber(num: string): string {
  let clean = num.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  return clean;
}

export default function KeranjangPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, totalPrice, totalItems } =
    useCart();
  const { lang } = useLanguage();

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const t = {
    id: {
      back: 'Kembali ke Katalog',
      brandTag: 'UMKM Surya Snack Banyuwangi',
      title: 'Keranjang Belanja',
      subtitle:
        'Tinjau daftar camilan & minuman khas Banyuwangi pilihan Anda sebelum mengirimkan rincian konsultasi atau pemesanan langsung ke WhatsApp admin.',
      addMoreBtn: 'Tambah Produk Lainnya',
      emptyTitle: 'Keranjang Belanja Masih Kosong',
      emptyDesc:
        'Anda belum menambahkan produk ke keranjang. Silakan jelajahi koleksi oleh-oleh khas Banyuwangi kami.',
      emptyBtn: 'Lihat Katalog Produk',
      selectedItems: 'Item Dipilih',
      clearCart: 'Kosongkan Keranjang',
      variantLabel: 'Varian:',
      removeTitle: 'Hapus produk',
      summaryTitle: 'Ringkasan Pilihan',
      nameLabel: 'Nama Anda (Opsional)',
      namePlaceholder: 'Contoh: Bu Ani / Pak Budi',
      addressLabel: 'Kecamatan / Kota Tujuan (Opsional)',
      addressPlaceholder: 'Contoh: Banyuwangi Kota / Surabaya',
      totalItemsLabel: 'Total Item Pilihan',
      estTotalLabel: 'Estimasi Total Produk',
      reviewBtn: 'Lihat Rincian & Kirim WhatsApp',
      checkoutPageBtn: 'Lanjut ke Halaman Checkout',
      addCatalogBtn: 'Tambah Produk Lainnya',
      modalTitle: 'Rincian Daftar Pilihan Produk',
      modalName: 'Nama:',
      modalAddress: 'Alamat/Kecamatan:',
      notFilled: '(Tidak diisi)',
      productListTitle: 'Daftar Produk',
      productTypes: 'Jenis Produk',
      modalTotal: 'Estimasi Total Harga:',
      editBtn: 'Kembali Edit',
      sendWaBtn: 'Kirim ke WhatsApp',
      sendWaAdmin1Btn: 'WhatsApp Admin 1',
      sendWaAdmin2Btn: 'WhatsApp Admin 2',
    },
    en: {
      back: 'Back to Catalog',
      brandTag: 'Banyuwangi Surya Snack MSME',
      title: 'Shopping Cart',
      subtitle:
        'Review your selected Banyuwangi snacks & beverages before sending your inquiry or order details directly to our WhatsApp admin.',
      addMoreBtn: 'Add Other Products',
      emptyTitle: 'Your Shopping Cart is Empty',
      emptyDesc:
        'You have not added any items yet. Explore our signature Banyuwangi food and beverage catalog.',
      emptyBtn: 'Browse Product Catalog',
      selectedItems: 'Selected Items',
      clearCart: 'Clear Cart',
      variantLabel: 'Variant:',
      removeTitle: 'Remove product',
      summaryTitle: 'Selection Summary',
      nameLabel: 'Your Name (Optional)',
      namePlaceholder: 'e.g., Mrs. Ani / Mr. Budi',
      addressLabel: 'District / Destination City (Optional)',
      addressPlaceholder: 'e.g., Banyuwangi / Surabaya',
      totalItemsLabel: 'Total Selected Items',
      estTotalLabel: 'Estimated Product Total',
      reviewBtn: 'Review Details & Send WhatsApp',
      checkoutPageBtn: 'Proceed to Checkout Page',
      addCatalogBtn: 'Add Other Products',
      modalTitle: 'Selected Products Summary',
      modalName: 'Name:',
      modalAddress: 'Address / District:',
      notFilled: '(Not provided)',
      productListTitle: 'Product List',
      productTypes: 'Product Types',
      modalTotal: 'Estimated Total Price:',
      editBtn: 'Back to Edit',
      sendWaBtn: 'Send to WhatsApp',
      sendWaAdmin1Btn: 'WhatsApp Admin 1',
      sendWaAdmin2Btn: 'WhatsApp Admin 2',
    },
  }[lang];

  const handleCheckoutWA = (targetPhone: string) => {
    if (cart.length === 0) return;

    const cleanPhone = formatWaNumber(targetPhone || waNumbers.wa1);

    let message =
      lang === 'en'
        ? `*PRODUCT INQUIRY / ORDER - SURYA SNACK*\n\n`
        : `*KONSULTASI / TANYA PRODUK - SURYA SNACK*\n\n`;

    if (customerName) {
      message +=
        lang === 'en'
          ? `👤 *Name:* ${customerName}\n`
          : `👤 *Nama Pembeli:* ${customerName}\n`;
    }
    if (customerAddress) {
      message +=
        lang === 'en'
          ? `📍 *District/City:* ${customerAddress}\n`
          : `📍 *Alamat/Kecamatan:* ${customerAddress}\n`;
    }

    message +=
      lang === 'en'
        ? `\n📦 *Selected Products (${totalItems} pcs):*\n`
        : `\n📦 *Daftar Produk yang Ingin Ditanyakan (${totalItems} pcs):*\n`;
    message += `-----------------------------------\n`;

    cart.forEach((item, index) => {
      const priceVal = item.product.price ?? 0;
      const itemTotal = priceVal * item.quantity;
      const variantText = item.product.selectedVariant
        ? ` (${item.product.selectedVariant})`
        : '';

      message += `${index + 1}. *${item.product.name}${variantText}*\n`;
      message +=
        lang === 'en'
          ? `   └ Qty: ${item.quantity} pcs | Price: ${formatRupiah(item.product.price)} = *${formatRupiah(itemTotal)}*\n`
          : `   └ Jumlah: ${item.quantity} pcs | Harga: ${formatRupiah(item.product.price)} = *${formatRupiah(itemTotal)}*\n`;
    });

    message += `-----------------------------------\n`;
    message +=
      lang === 'en'
        ? `💰 *ESTIMATED TOTAL:* *${formatRupiah(totalPrice)}*\n\n`
        : `💰 *ESTIMASI TOTAL:* *${formatRupiah(totalPrice)}*\n\n`;
    message +=
      lang === 'en'
        ? `Hello Admin Surya Snack, I would like to ask about availability, flavors, and details for the products above. Thank you! 🙏`
        : `Halo Kak Admin, saya ingin bertanya-tanya seputar ketersediaan, rasa, dan detail dari produk-produk di atas ya. Mohon informasinya, terima kasih! 🙏`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${cleanPhone}?text=${encodedMessage}`, '_blank');
    setIsModalOpen(false);
  };

  const checkoutHref = `/checkout?${new URLSearchParams({
    ...(customerName.trim() ? { name: customerName.trim() } : {}),
    ...(customerAddress.trim() ? { address: customerAddress.trim() } : {}),
  }).toString()}`;

  const hasSecondWa = Boolean(
    waNumbers.wa2 && formatWaNumber(waNumbers.wa2).length >= 8
  );

  return (
    <div className="min-h-screen bg-white text-[#4A0810] font-['Inter',sans-serif] selection:bg-[#4A0810] selection:text-white antialiased overflow-x-hidden">
      <div className="mx-auto w-full max-w-280 px-4 sm:px-6 pb-20 pt-20 sm:pt-24 space-y-6 sm:space-y-8">
        {/* Header Bar — selaras dengan ProductDetailClient */}
        <div className="flex flex-wrap items-center justify-between gap-4">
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

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#4A0810]/25 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#4A0810] shrink-0" />
            <span className="text-xs font-semibold text-[#4A0810]">
              {t.brandTag}
            </span>
          </div>
        </div>

        {/* Judul & Aksi Tambah Produk */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 rounded-2xl border border-[#4A0810]/25 bg-white p-5 sm:p-8 shadow-xs">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[32px] font-extrabold text-[#4A0810] leading-[1.2] tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A0810]/80 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          {cart.length > 0 && (
            <Link
              href="/katalog"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl border border-[#4A0810] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0810] transition-all hover:bg-[#4A0810] hover:text-white w-fit shrink-0"
            >
              <FontAwesomeIcon icon={faCartPlus} className="h-3.5 w-3.5 shrink-0" />
              <span>{t.addMoreBtn}</span>
            </Link>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#4A0810]/30 bg-white p-12 sm:p-16 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 bg-stone-50 text-[#4A0810] border border-[#4A0810]/20 rounded-2xl flex items-center justify-center mx-auto text-2xl">
              <FontAwesomeIcon icon={faShoppingBag} />
            </div>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl sm:text-2xl font-bold text-[#4A0810]">
              {t.emptyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#4A0810]/80 max-w-md mx-auto leading-relaxed">
              {t.emptyDesc}
            </p>
            <div className="pt-2">
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 min-h-10.5 rounded-xl bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold px-6 py-2.5 text-xs sm:text-sm transition shadow-2xs"
              >
                <FontAwesomeIcon icon={faStore} className="h-3.5 w-3.5" />
                <span>{t.emptyBtn}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Daftar Item */}
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="text-xs font-bold text-[#4A0810] uppercase tracking-wider">
                  {t.selectedItems} ({totalItems} pcs)
                </span>
                <div className="flex items-center gap-4">
                  <Link
                    href="/katalog"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A0810] hover:underline"
                  >
                    <FontAwesomeIcon icon={faCartPlus} className="h-3 w-3" />
                    <span>{t.addMoreBtn}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-[#4A0810]/70 hover:text-[#4A0810] hover:underline cursor-pointer transition"
                  >
                    {t.clearCart}
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {cart.map((item: CartItem, index: number) => {
                  const displayImg =
                    item.product.image_url ||
                    (Array.isArray(item.product.images) ? item.product.images[0] : null) ||
                    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=200';

                  const uniqueKey = `${item.product.id}-${item.product.selectedVariant || 'utama'}-${index}`;

                  return (
                    <div
                      key={uniqueKey}
                      className="bg-white p-4 rounded-2xl border border-[#4A0810]/20 shadow-2xs flex items-center gap-3.5 sm:gap-4 transition hover:border-[#4A0810]/45"
                    >
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-50 border border-[#4A0810]/15 shrink-0">
                        <Image
                          src={displayImg}
                          alt={item.product.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm sm:text-base font-bold text-[#4A0810] truncate">
                          {item.product.name}
                        </h3>
                        {item.product.selectedVariant && (
                          <span className="inline-block bg-stone-50 text-[#4A0810] border border-[#4A0810]/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full mt-1">
                            {t.variantLabel} {item.product.selectedVariant}
                          </span>
                        )}
                        <p className="text-xs sm:text-sm font-extrabold text-[#4A0810] mt-1">
                          {formatRupiah(item.product.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 bg-stone-50 px-2 py-1 rounded-xl border border-[#4A0810]/20">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.product.selectedVariant
                            )
                          }
                          aria-label="Kurangi jumlah"
                          className="w-7 h-7 rounded-lg bg-white hover:bg-stone-100 flex items-center justify-center text-xs font-bold text-[#4A0810] cursor-pointer transition border border-[#4A0810]/15"
                        >
                          <FontAwesomeIcon icon={faMinus} className="w-2.5 h-2.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#4A0810]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.product.selectedVariant
                            )
                          }
                          aria-label="Tambah jumlah"
                          className="w-7 h-7 rounded-lg bg-[#4A0810] hover:bg-[#32040A] flex items-center justify-center text-xs font-bold text-white cursor-pointer transition"
                        >
                          <FontAwesomeIcon icon={faPlus} className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.product.id, item.product.selectedVariant)
                        }
                        className="p-2 text-[#4A0810]/60 hover:text-[#4A0810] transition cursor-pointer"
                        title={t.removeTitle}
                      >
                        <FontAwesomeIcon icon={faTrash} className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ringkasan Pilihan */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24 min-w-0">
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-[#4A0810]/25 shadow-xs space-y-5">
                <div className="border-b border-[#4A0810]/15 pb-3.5 space-y-1">
                  <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-lg sm:text-xl text-[#4A0810]">
                    {t.summaryTitle}
                  </h2>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#4A0810] mb-1.5">
                      {t.nameLabel}
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="w-full bg-white border border-[#4A0810]/25 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#4A0810] placeholder:text-[#4A0810]/45 focus:outline-none focus:border-[#4A0810]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4A0810] mb-1.5">
                      {t.addressLabel}
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder={t.addressPlaceholder}
                      className="w-full bg-white border border-[#4A0810]/25 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#4A0810] placeholder:text-[#4A0810]/45 focus:outline-none focus:border-[#4A0810]"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#4A0810]/15 text-xs sm:text-sm text-[#4A0810]/85">
                  <div className="flex justify-between">
                    <span>{t.totalItemsLabel}</span>
                    <span className="font-bold text-[#4A0810]">{totalItems} pcs</span>
                  </div>
                  <div className="flex justify-between items-center text-sm sm:text-base font-bold text-[#4A0810] pt-2.5 border-t border-[#4A0810]/15">
                    <span>{t.estTotalLabel}</span>
                    <span className="font-extrabold text-lg sm:text-xl text-[#4A0810]">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    href={checkoutHref}
                    className="group w-full min-h-10.5 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold py-2.5 px-5 rounded-xl shadow-2xs transition-all flex items-center justify-center gap-2 text-xs sm:text-sm active:scale-[0.99]"
                  >
                    <span>{t.checkoutPageBtn}</span>
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full min-h-10.5 bg-white hover:bg-stone-50 text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] font-semibold py-2.5 px-5 rounded-xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer active:scale-[0.99]"
                  >
                    <FontAwesomeIcon icon={faFileInvoice} className="h-3.5 w-3.5" />
                    <span>{t.reviewBtn}</span>
                  </button>

                  <Link
                    href="/katalog"
                    className="w-full min-h-10.5 bg-white hover:bg-[#4A0810] text-[#4A0810] hover:text-white border border-[#4A0810] font-semibold py-2.5 px-5 rounded-xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <FontAwesomeIcon icon={faCartPlus} className="h-3.5 w-3.5" />
                    <span>{t.addCatalogBtn}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Rincian WhatsApp */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-[#4A0810]/25 overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-[#4A0810] text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FontAwesomeIcon icon={faFileInvoice} className="text-amber-300 text-base" />
                  <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-base">
                    {t.modalTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
                >
                  <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-[#4A0810]">
                <div className="bg-stone-50 p-3.5 rounded-xl border border-[#4A0810]/15 space-y-1">
                  <p>
                    <strong>{t.modalName}</strong> {customerName || t.notFilled}
                  </p>
                  <p>
                    <strong>{t.modalAddress}</strong> {customerAddress || t.notFilled}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[#4A0810] uppercase tracking-wider mb-2 text-xs">
                    {t.productListTitle} ({cart.length} {t.productTypes} | Total {totalItems} pcs):
                  </h4>
                  <div className="divide-y divide-[#4A0810]/15 border-y border-[#4A0810]/15">
                    {cart.map((item, idx) => {
                      const itemPrice = item.product.price || 0;
                      const subtotal = itemPrice * item.quantity;

                      return (
                        <div key={idx} className="py-2.5 flex justify-between items-center gap-2">
                          <div>
                            <p className="font-bold text-[#4A0810]">
                              {item.product.name}{' '}
                              {item.product.selectedVariant
                                ? `(${item.product.selectedVariant})`
                                : ''}
                            </p>
                            <p className="text-[#4A0810]/70 text-xs">
                              {item.quantity} pcs × {formatRupiah(itemPrice)}
                            </p>
                          </div>
                          <span className="font-bold text-[#4A0810] text-xs sm:text-sm">
                            {formatRupiah(subtotal)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-sm font-bold text-[#4A0810]">
                  <span>{t.modalTotal}</span>
                  <span className="text-lg font-extrabold text-[#4A0810]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>

              <div className="p-5 bg-stone-50 border-t border-[#4A0810]/15 space-y-2.5">
                {hasSecondWa ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleCheckoutWA(waNumbers.wa1)}
                        className="w-full min-h-10.5 bg-[#15803D] hover:bg-[#166534] text-white font-semibold py-2.5 px-3 rounded-xl shadow-2xs text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} className="text-base shrink-0" />
                        <span>{t.sendWaAdmin1Btn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCheckoutWA(waNumbers.wa2)}
                        className="w-full min-h-10.5 bg-[#15803D] hover:bg-[#166534] text-white font-semibold py-2.5 px-3 rounded-xl shadow-2xs text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} className="text-base shrink-0" />
                        <span>{t.sendWaAdmin2Btn}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="w-full min-h-10.5 bg-white hover:bg-stone-100 text-[#4A0810] font-semibold py-2.5 rounded-xl border border-[#4A0810]/25 text-xs sm:text-sm transition cursor-pointer"
                    >
                      {t.editBtn}
                    </button>
                  </>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 min-h-10.5 bg-white hover:bg-stone-100 text-[#4A0810] font-semibold py-2.5 rounded-xl border border-[#4A0810]/25 text-xs sm:text-sm transition cursor-pointer"
                    >
                      {t.editBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCheckoutWA(waNumbers.wa1)}
                      className="flex-1 min-h-10.5 bg-[#15803D] hover:bg-[#166534] text-white font-semibold py-2.5 rounded-xl shadow-2xs text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faWhatsapp} className="text-base" />
                      <span>{t.sendWaBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}