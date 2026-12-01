// src/components/admin/pengaturan/TabLogin.jsx
"use client";

import React from "react";

const DEFAULT_LOGIN_BG =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1920";

function IconResetSoft({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function IconImageFrameSoft({ className = "w-4 h-4" }) {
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
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="8.8" cy="9.8" r="1.4" />
      <path d="m20.5 15.5-4.7-4.7-7.8 8.7" />
    </svg>
  );
}

function IconCloudUploadSoft({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M6.5 18.5h11a4.5 4.5 0 0 0 .8-8.9A5.5 5.5 0 0 0 7.6 8.2 3.8 3.8 0 0 0 6.5 18.5Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M12 16v-5.5" />
      <path d="m9.6 12.8 2.4-2.4 2.4 2.4" />
    </svg>
  );
}

function IconSpinnerRing({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={`${className} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export default function TabLogin({
  form,
  uploadingField,
  onChange,
  onBatchChange,
  onUpload,
}) {
  const isUploading = uploadingField === "login_bg_url";
  const previewSrc = form.login_bg_url?.trim() || DEFAULT_LOGIN_BG;

  const handleResetDefault = () => {
    if (!confirm("Kembalikan background halaman login ke gambar bawaan?")) return;
    if (onBatchChange) {
      onBatchChange({ login_bg_url: "" });
    }
  };

  return (
    <div className="space-y-6 font-sans antialiased text-[#231B16]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            1. Background Halaman Login Admin
          </h2>
          <p className="text-xs leading-relaxed text-[#6B5A4E]">
            Unggah gambar latar belakang halaman masuk admin ke Google Drive, lalu klik{" "}
            <strong className="font-semibold text-[#231B16]">Simpan Perubahan</strong>.
          </p>
        </div>

        {form.login_bg_url && (
          <button
            type="button"
            onClick={handleResetDefault}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F5] hover:bg-stone-100 text-[#231B16] border border-stone-200 transition cursor-pointer w-fit shrink-0"
          >
            <IconResetSoft className="w-3.5 h-3.5 text-[#8C5613]" />
            <span>Reset Bawaan</span>
          </button>
        )}
      </div>

      {/* Pratinjau Foto Background Bersih */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E]">
          Pratinjau Foto Background
        </label>
        <div className="relative w-full h-48 sm:h-64 md:h-72 rounded-2xl overflow-hidden border border-stone-200/90 bg-[#120c0a] shadow-[0_8px_28px_-14px_rgba(35,27,22,0.08)]">
          <img
            src={previewSrc}
            alt="Preview Background Login"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_LOGIN_BG;
            }}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Input Link & Tombol Upload ke Google Drive */}
      <div className="p-4 sm:p-6 bg-[#FAF8F5]/85 rounded-2xl border border-stone-200/90 space-y-3">
        <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912]">
          <IconImageFrameSoft className="w-4 h-4 text-[#8C5613] shrink-0" />
          <span>Link / Upload Gambar Background (Google Drive)</span>
        </label>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            name="login_bg_url"
            value={form.login_bg_url || ""}
            onChange={onChange}
            placeholder="Kosongkan untuk default, atau unggah gambar ke Google Drive..."
            className="min-w-0 flex-1 bg-white border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:border-[#4A0810] transition"
          />

          <label className="inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap cursor-pointer transition shrink-0">
            {isUploading ? (
              <IconSpinnerRing className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <IconCloudUploadSoft className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>{isUploading ? "Mengunggah..." : "Upload ke Drive"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={isUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload("login_bg_url", file);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <p className="text-xs leading-relaxed text-[#6B5A4E]">
          Gambar akan otomatis masuk ke folder{" "}
          <strong className="font-semibold text-[#231B16]">login</strong> di Google Drive. Setelah selesai mengunggah, klik tombol{" "}
          <strong className="font-semibold text-[#231B16]">Simpan Perubahan</strong> di bagian atas atau bawah halaman.
        </p>
      </div>
    </div>
  );
}