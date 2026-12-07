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
    <div className="min-w-0 space-y-6 font-['Plus_Jakarta_Sans',sans-serif] text-[#231914]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6D7BE] pb-4">
        <div className="min-w-0 space-y-1">
          <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#B45309]">
            Tampilan Masuk • Surya Snack Banyuwangi
          </span>
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            1. Background Halaman Login Admin
          </h2>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#6E5E53]">
            Unggah gambar latar belakang halaman masuk admin ke Google Drive, lalu klik{" "}
            <strong className="font-semibold text-[#231914]">Simpan Perubahan</strong>.
          </p>
        </div>

        {form.login_bg_url && (
          <button
            type="button"
            onClick={handleResetDefault}
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#F3ECE0] hover:bg-[#E6D7BE]/60 text-[#4A0810] border border-[#E6D7BE] transition-colors cursor-pointer shrink-0"
          >
            <IconResetSoft className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
            <span>Reset Bawaan</span>
          </button>
        )}
      </div>

      {/* Pratinjau Foto Background Bersih */}
      <div className="space-y-2 min-w-0">
        <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53]">
          Pratinjau Foto Background
        </label>
        <div className="relative w-full h-48 sm:h-64 md:h-72 rounded-[20px] overflow-hidden border border-[#E6D7BE] bg-[#120c0a] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]">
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
      <div className="min-w-0 p-4 sm:p-6 bg-[#FAF7F2] rounded-[20px] border border-[#E6D7BE] space-y-3">
        <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A0810]">
          <IconImageFrameSoft className="w-4 h-4 text-[#B45309] shrink-0" />
          <span>Link / Upload Gambar Background (Google Drive)</span>
        </label>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            name="login_bg_url"
            value={form.login_bg_url || ""}
            onChange={onChange}
            placeholder="Kosongkan untuk default, atau unggah gambar ke Google Drive..."
            className="min-w-0 flex-1 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors"
          />

          <label className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap cursor-pointer transition-colors shrink-0">
            {isUploading ? (
              <IconSpinnerRing className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            ) : (
              <IconCloudUploadSoft className="w-3.5 h-3.5 text-amber-200 shrink-0" />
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

        <p className="text-xs leading-relaxed text-[#6E5E53]">
          Gambar akan otomatis masuk ke folder{" "}
          <strong className="font-semibold text-[#231914]">login</strong> di Google Drive. Setelah selesai mengunggah, klik tombol{" "}
          <strong className="font-semibold text-[#231914]">Simpan Perubahan</strong> di bagian atas atau bawah halaman.
        </p>
      </div>
    </div>
  );
}