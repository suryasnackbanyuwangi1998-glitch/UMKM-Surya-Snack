// src/app/admin/banner/tambah/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faImage, faSpinner, faCheckCircle } from "@fortawesome/free-solid-svg-icons";

export default function TambahBannerPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [bannerNumber, setBannerNumber] = useState("1");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      alert("Silakan pilih gambar banner terlebih dahulu!");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("imageFile", imageFile);
      formData.append("banner_number", bannerNumber);

      const res = await fetch("/api/banners", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!result.success) throw new Error(result.message || "Gagal menyimpan banner.");

      setSuccessMsg("Banner berhasil disimpan ke Google Drive & aktif di website!");
      setTimeout(() => {
        router.push("/admin/dashboard");
      }, 1500);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-4xl mx-auto space-y-6 sm:space-y-8 bg-[#FAF8F5] min-h-full text-[#231B16] font-sans antialiased selection:bg-[#4A0810] selection:text-amber-100">
      <div className="bg-white border border-stone-200/90 p-5 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C5613]">
            Banner Promosi
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#3b0912]">
            Tambah Banner Baru (Google Drive)
          </h1>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#6B5A4E]">
            Unggah gambar poster promosi yang akan langsung disimpan ke Google Drive.
          </p>
        </div>
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#FAF8F5] text-[#3b0912] border border-stone-300 hover:border-[#4A0810]/50 text-xs font-semibold px-4 py-2.5 rounded-xl transition shrink-0 w-full sm:w-auto"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5 shrink-0" />
          <span>Kembali</span>
        </Link>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50/95 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center gap-2.5">
          <FontAwesomeIcon icon={faCheckCircle} className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="min-w-0 lg:col-span-2 space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/90 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-4">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912]">
              Pilih Gambar Banner
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <label className="w-full min-w-0 flex-1 cursor-pointer bg-[#FAF8F5] border-2 border-dashed border-stone-300 hover:border-[#4A0810] rounded-xl p-6 sm:p-8 text-center transition flex flex-col items-center justify-center gap-2">
                <FontAwesomeIcon icon={faImage} className="w-6 h-6 text-[#8C5613]" />
                <span className="block text-xs font-semibold text-[#231B16]">
                  Pilih file gambar dari komputer
                </span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              {imagePreview && (
                <div className="relative w-full sm:w-40 h-32 rounded-xl overflow-hidden border border-stone-200 shrink-0 shadow-xs bg-white">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/90 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)]">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912] mb-2">
              Nomor Urut Banner
            </label>
            <input
              type="number"
              value={bannerNumber}
              onChange={(e) => setBannerNumber(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200/90 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-3.5 lg:sticky lg:top-6">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912] border-b border-stone-100 pb-3">
              Tindakan
            </h3>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold py-3.5 rounded-xl text-[11px] uppercase tracking-[0.14em] shadow-sm border border-amber-300/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
            >
              {submitting ? (
                <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin text-amber-300" />
              ) : (
                <span>Simpan ke Drive</span>
              )}
            </button>
            <Link
              href="/admin/dashboard"
              className="block w-full text-center bg-stone-100 hover:bg-stone-200/80 text-[#231B16] font-bold py-3.5 rounded-xl text-[11px] uppercase tracking-[0.14em] transition"
            >
              Batal
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}