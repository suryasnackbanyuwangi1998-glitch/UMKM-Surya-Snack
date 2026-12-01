// src/components/admin/pengaturan/TabKontak.jsx
"use client";

import React from "react";

function IconWhatsAppChat({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M20 11.5a8 8 0 0 1-12 7l-4 1.2 1.2-3.9a8 8 0 1 1 14.8-4.3Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M9.2 9.2l1.2 1.5-.8.9a5.2 5.2 0 0 0 2.2 2.2l.9-.8 1.5 1.2-.6.9c-.2.3-.6.4-1 .3-1.8-.5-3.3-2-3.8-3.8-.1-.4 0-.8.3-1l.9-.6Z" />
    </svg>
  );
}

function IconSocialLinks({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5.5" r="2.5" fill="currentColor" fillOpacity="0.15" />
      <circle cx="6" cy="12" r="2.5" fill="currentColor" fillOpacity="0.15" />
      <circle cx="18" cy="18.5" r="2.5" fill="currentColor" fillOpacity="0.15" />
      <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
    </svg>
  );
}

function IconStoreLocation({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M12 21s7-5.7 7-11.5a7 7 0 1 0-14 0C5 15.3 12 21 12 21Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="12" cy="9.5" r="2.3" />
    </svg>
  );
}

export default function TabKontak({ form = {}, onChange }) {
  return (
    <div className="space-y-8 font-sans antialiased text-[#231B16]">
      {/* 1. Kontak WhatsApp Admin */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-200/80 pb-3">
          <IconWhatsAppChat className="w-5 h-5 text-[#8C5613] shrink-0" />
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            1. Layanan Chat WhatsApp
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Nomor WhatsApp Utama
            </label>
            <input
              type="text"
              name="whatsapp_number"
              value={form.whatsapp_number || ""}
              onChange={onChange}
              placeholder="089509604700"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Nomor WhatsApp Cadangan (Opsional)
            </label>
            <input
              type="text"
              name="whatsapp_number_2"
              value={form.whatsapp_number_2 || ""}
              onChange={onChange}
              placeholder="08xxxxxxxxxx"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Pesan Pembuka Otomatis WhatsApp
          </label>
          <textarea
            rows={2}
            name="whatsapp_message"
            value={form.whatsapp_message || ""}
            onChange={onChange}
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>
      </div>

      {/* 2. Kanal Sosial & Marketplace */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-200/80 pb-3">
          <IconSocialLinks className="w-5 h-5 text-[#8C5613] shrink-0" />
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            2. Kanal Sosial &amp; Marketplace
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Tautan TikTok Shop
            </label>
            <input
              type="text"
              name="tiktok_shop_url"
              value={form.tiktok_shop_url || ""}
              onChange={onChange}
              placeholder="https://www.tiktok.com/@..."
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Tautan Instagram
            </label>
            <input
              type="text"
              name="instagram_url"
              value={form.instagram_url || ""}
              onChange={onChange}
              placeholder="https://www.instagram.com/..."
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Alamat Email
            </label>
            <input
              type="email"
              name="email_address"
              value={form.email_address || ""}
              onChange={onChange}
              placeholder="halo@suryasnack.com"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>
      </div>

      {/* 3. Informasi Toko, Jam Operasional & Peta */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-200/80 pb-3">
          <IconStoreLocation className="w-5 h-5 text-[#8C5613] shrink-0" />
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            3. Lokasi Toko, Jam Operasional &amp; Peta
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Nama Usaha / Toko
            </label>
            <input
              type="text"
              name="store_name"
              value={form.store_name || ""}
              onChange={onChange}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Jam Operasional
            </label>
            <input
              type="text"
              name="open_hours"
              value={form.open_hours || ""}
              onChange={onChange}
              placeholder="Senin - Minggu: 08.00 - 21.00 WIB"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Alamat Lengkap
          </label>
          <textarea
            rows={2}
            name="store_address"
            value={form.store_address || ""}
            onChange={onChange}
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>

        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Embed URL / Kode Google Maps
          </label>
          <textarea
            rows={2}
            name="google_maps_embed"
            value={form.google_maps_embed || ""}
            onChange={onChange}
            placeholder="https://www.google.com/maps/embed?pb=..."
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>
      </div>
    </div>
  );
}