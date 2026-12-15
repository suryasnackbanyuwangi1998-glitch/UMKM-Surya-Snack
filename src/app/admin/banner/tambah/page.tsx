"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faImage } from "@fortawesome/free-solid-svg-icons";

async function compressImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= 600 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxWidth = 1600;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${baseName}.webp`, { type: "image/webp" })
          );
        },
        "image/webp",
        0.85
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

export default function TambahBannerPage() {
  const router = useRouter();
  const isAuthorized = useAdminAuth();

  const [bannerNumber, setBannerNumber] = useState("1");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  if (!isAuthorized) {
    return null;
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setImageFile(file);
      setImagePreview(objectUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      alert("Silakan pilih gambar banner terlebih dahulu sebelum menyimpan.");
      return;
    }

    const optimizedFile = await compressImageForUpload(imageFile);
    const instantDataUrl = await fileToDataUrl(optimizedFile);

    if (typeof window !== "undefined" && instantDataUrl) {
      try {
        window.sessionStorage.setItem(
          "surya_snack_pending_banner",
          JSON.stringify({
            banner_number: parseInt(bannerNumber, 10) || 1,
            title: "Banner Promosi",
            previewUrl: instantDataUrl,
            createdAt: Date.now(),
          })
        );
      } catch {
        // Abaikan jika sessionStorage penuh
      }
    }

    const formData = new FormData();
    formData.append("imageFile", optimizedFile);
    formData.append("banner_number", bannerNumber);

    // Jalankan upload ke Google Drive & database di latar belakang tanpa menahan UI
    fetch("/api/banners", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then((result) => {
        if (!result.success) {
          console.error("Gagal menyimpan banner ke Drive:", result.message);
        }
      })
      .catch((err) => {
        console.error("Kendala jaringan saat menyimpan banner:", err);
      });

    router.replace("/admin/dashboard");
    router.refresh();
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-290 mx-auto space-y-5 bg-[#FAF7F2] min-h-full text-[#231914] font-['Plus_Jakarta_Sans',sans-serif] transition-all duration-500 ease-out">
      {/* ================= KOP HALAMAN BANNER ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
            Sorotan Etalase • Surya Snack
          </span>
          <h1 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#4A0810] leading-tight">
            Tambah Banner &amp; Kabar Spesial
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6E5E53] leading-relaxed">
            Sajikan visual hangat untuk menyambut tamu di beranda rumah oleh-oleh khas Banyuwangi.
          </p>
        </div>

        <Link
          href="/admin/dashboard"
          className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/60 text-[#4A0810] border border-[#E6D7BE] text-xs font-semibold px-4 py-2 rounded-xl transition-colors duration-300 shrink-0 w-full sm:w-auto"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5 shrink-0" />
          <span>Kembali ke Etalase</span>
        </Link>
      </div>

      {/* ================= FORM & PANEL TINDAKAN ================= */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        <div className="min-w-0 lg:col-span-8 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                Visual Sajian
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#4A0810]">
                Foto Banner Etalase
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <label className="w-full min-w-0 flex-1 min-h-11 cursor-pointer bg-[#FAF7F2] border border-dashed border-[#E6D7BE] hover:border-[#4A0810] rounded-xl p-6 text-center transition-all duration-300 flex flex-col items-center justify-center gap-2">
                <FontAwesomeIcon
                  icon={faImage}
                  className="w-5 h-5 text-[#B45309]"
                />
                <span className="block text-xs font-semibold text-[#231914]">
                  {imageFile
                    ? imageFile.name
                    : "Pilih berkas foto banner dari perangkat"}
                </span>
                <span className="block text-[11px] text-[#6E5E53]">
                  Disarankan foto terang dan jelas agar serasi dengan nuansa etalase
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imagePreview && (
                <div className="w-full sm:w-44 aspect-4/3 rounded-xl overflow-hidden border border-[#E6D7BE] bg-[#F3ECE0] shrink-0">
                  <img
                    src={imagePreview}
                    alt="Pratinjau Banner"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-2">
            <label
              htmlFor="banner-number"
              className="block text-xs font-semibold text-[#231914]"
            >
              Nomor Urut Tampil di Beranda
            </label>
            <input
              id="banner-number"
              type="number"
              min={1}
              value={bannerNumber}
              onChange={(e) => setBannerNumber(e.target.value)}
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
            <p className="text-[11px] text-[#6E5E53]">
              Urutan angka lebih kecil akan tampil lebih awal pada sorotan beranda.
            </p>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-4 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-3 lg:sticky lg:top-6">
            <div className="border-b border-[#E6D7BE] pb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                Penyimpanan
              </span>
              <h3 className="text-base font-bold text-[#4A0810]">
                Terbitkan Banner
              </h3>
            </div>

            <button
              type="submit"
              className="w-full min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Simpan ke Drive</span>
            </button>

            <Link
              href="/admin/dashboard"
              className="w-full min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/60 text-[#4A0810] border border-[#E6D7BE] font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors duration-300 flex items-center justify-center"
            >
              Batal
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}