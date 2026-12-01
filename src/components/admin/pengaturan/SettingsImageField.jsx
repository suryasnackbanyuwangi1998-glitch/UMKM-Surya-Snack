// src/components/admin/pengaturan/SettingsImageField.jsx
"use client";

import React, { useId, useRef } from "react";

function IconPhotoGallery({ className = "w-5 h-5" }) {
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
        x="3"
        y="4.5"
        width="18"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="m7.5 15.5 3-3.5 2.4 2.4 3.6-4.4 2.5 5.5H7.5Z" />
      <circle cx="8.8" cy="9.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconUploadCloud({ className = "w-4 h-4" }) {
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
        d="M12 16V6.5"
      />
      <path d="m8.2 10.2 3.8-3.8 3.8 3.8" />
      <path d="M4.5 15.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

function IconSpinnerRing({ className = "w-4 h-4" }) {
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

function IconClearLink({ className = "w-4 h-4" }) {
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
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export default function SettingsImageField({
  label,
  name,
  value = "",
  placeholder = "Tempel link gambar atau unggah file",
  uploadingField,
  onChange,
  onUpload,
}) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const isUploading = uploadingField === name;
  const trimmedValue = typeof value === "string" ? value.trim() : "";

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || typeof onUpload !== "function") return;
    await onUpload(name, file);
    e.target.value = "";
  };

  const handleClearValue = () => {
    if (typeof onChange !== "function") return;
    onChange({
      target: {
        name,
        value: "",
      },
    });
  };

  return (
    <div className="min-w-0 bg-[#FAF8F5]/85 border border-stone-200/90 rounded-2xl p-4 sm:p-5 space-y-3.5 font-sans antialiased text-[#231B16]">
      <div className="flex items-center gap-2">
        <IconPhotoGallery className="w-5 h-5 text-[#8C5613] shrink-0" />
        <label
          htmlFor={inputId}
          className="block min-w-0 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912]"
        >
          {label}
        </label>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <input
          id={inputId}
          type="text"
          name={name}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-white border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:border-[#4A0810] transition"
        />

        <div className="flex items-center gap-2 shrink-0">
          {typeof onUpload === "function" && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] disabled:opacity-60 text-amber-100 font-bold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap transition cursor-pointer"
              >
                {isUploading ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconUploadCloud className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>{isUploading ? "Mengunggah..." : "Unggah"}</span>
              </button>
            </>
          )}

          {trimmedValue && (
            <button
              type="button"
              onClick={handleClearValue}
              title="Kosongkan URL gambar"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 transition cursor-pointer shrink-0"
            >
              <IconClearLink className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {trimmedValue && (
        <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="w-full sm:w-32 h-24 rounded-xl overflow-hidden border border-stone-200 bg-white shrink-0">
            <img
              src={trimmedValue}
              alt={label || "Pratinjau gambar"}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="min-w-0 text-[11px] text-[#6B5A4E] break-all leading-relaxed">
            {trimmedValue}
          </p>
        </div>
      )}
    </div>
  );
}