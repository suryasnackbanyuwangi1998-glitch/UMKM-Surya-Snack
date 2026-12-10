// src/components/BannerManagementSection.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faPen,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

interface Banner {
  id: number;
  banner_number: number;
  title: string;
  image_url: string;
}

const FALLBACK_BANNER_IMAGE = "/logo.jpeg";

function extractDriveId(url: string): string | null {
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return fileMatch[1];

  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return lh3Match[1];

  const apiMatch = url.match(/\/api\/images\/([a-zA-Z0-9_-]+)/);
  if (apiMatch?.[1]) return apiMatch[1];

  const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (
    (url.includes("drive.google.com") || url.includes("googleusercontent.com")) &&
    idParamMatch?.[1]
  ) {
    return idParamMatch[1];
  }

  return null;
}

function resolveBannerImageUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== "string") {
    return FALLBACK_BANNER_IMAGE;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return FALLBACK_BANNER_IMAGE;
  }

  const driveId = extractDriveId(trimmed);
  if (driveId) {
    return `/api/images/${driveId}`;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  return `/${trimmed}`;
}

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

export default function BannerManagementSection() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notification, setNotification] = useState<string>("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string>(
    FALLBACK_BANNER_IMAGE
  );

  useEffect(() => {
    fetchBanners();
  }, []);

  useEffect(() => {
    if (!newImageFile) {
      setEditPreviewUrl(resolveBannerImageUrl(selectedBanner?.image_url));
      return;
    }

    const objectUrl = URL.createObjectURL(newImageFile);
    setEditPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [newImageFile, selectedBanner?.image_url]);

  async function fetchBanners() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("store_banners")
        .select("*")
        .order("banner_number", { ascending: true });

      if (error) throw error;
      if (data) {
        setBanners(data);
      }
    } catch (err) {
      console.error("Gagal memuat banner:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteBanner = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus banner ini?")) return;

    try {
      const { error } = await supabase
        .from("store_banners")
        .delete()
        .eq("id", id);
      if (error) throw error;

      setBanners((prev) => prev.filter((b) => b.id !== id));
      setNotification("Banner berhasil dihapus.");
      setTimeout(() => setNotification(""), 3000);
    } catch (error: any) {
      alert("Gagal menghapus banner: " + error.message);
    }
  };

  const handleOpenEditModal = (banner: Banner) => {
    setSelectedBanner({ ...banner });
    setNewImageFile(null);
    setEditPreviewUrl(resolveBannerImageUrl(banner.image_url));
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setNewImageFile(null);
    setSelectedBanner(null);
  };

  const handleUpdateBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBanner) return;

    const targetBanner = { ...selectedBanner };
    const fileToUpload = newImageFile;

    let optimisticUrl = targetBanner.image_url;
    if (fileToUpload) {
      optimisticUrl = await fileToDataUrl(fileToUpload);
    }

    // Perbarui UI dan tutup modal langsung tanpa menunggu proses upload Drive
    setBanners((prev) =>
      prev
        .map((item) =>
          item.id === targetBanner.id
            ? {
                ...item,
                title: targetBanner.title,
                banner_number: targetBanner.banner_number,
                image_url: optimisticUrl || item.image_url,
              }
            : item
        )
        .sort((a, b) => a.banner_number - b.banner_number)
    );

    handleCloseEditModal();
    setNotification("Perubahan banner disimpan.");
    setTimeout(() => setNotification(""), 3000);

    // Proses kompresi & penyimpanan ke Drive + Supabase berjalan di latar belakang
    (async () => {
      try {
        const formData = new FormData();
        formData.append("id", targetBanner.id.toString());
        formData.append("banner_number", targetBanner.banner_number.toString());
        formData.append("title", targetBanner.title);

        if (fileToUpload) {
          const optimizedFile = await compressImageForUpload(fileToUpload);
          formData.append("imageFile", optimizedFile);
        }

        const res = await fetch("/api/banners", {
          method: "PUT",
          body: formData,
        });

        const result = await res.json();
        if (!result.success) {
          console.error("Gagal mengupdate banner:", result.message);
          return;
        }

        if (result.data) {
          setBanners((prev) =>
            prev
              .map((item) =>
                item.id === result.data.id ? result.data : item
              )
              .sort((a, b) => a.banner_number - b.banner_number)
          );
        }
      } catch (error) {
        console.error("Kendala latar belakang saat update banner:", error);
      }
    })();
  };

  return (
    <div className="bg-white border border-amber-900/15 p-6 md:p-8 rounded-3xl shadow-sm space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-serif font-bold text-[#3b0912]">
            Banner Promosi
          </h2>
          <p className="text-xs text-gray-500">
            Kelola banner promosi toko Anda.
          </p>
        </div>
        <Link
          href="/admin/banner/tambah"
          className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 w-fit cursor-pointer"
        >
          <FontAwesomeIcon icon={faPlus} />
          <span>Tambah Banner</span>
        </Link>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-semibold">
          {notification}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-400 text-xs">
          Memuat banner...
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-gray-400 text-xs">
          Belum ada banner promosi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {banners.map((banner, index) => {
            const imageUrl = resolveBannerImageUrl(banner.image_url);

            return (
              <div
                key={`${banner.id}-${banner.image_url}`}
                className="border border-amber-900/15 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col justify-between"
              >
                <div className="relative h-44 bg-[#3b0912]/5 flex items-center justify-center p-2">
                  <img
                    src={imageUrl}
                    alt={banner.title || "Banner"}
                    loading="eager"
                    onError={(e) => {
                      const imgEl = e.currentTarget;
                      if (
                        imgEl.src !==
                        window.location.origin + FALLBACK_BANNER_IMAGE
                      ) {
                        imgEl.src = FALLBACK_BANNER_IMAGE;
                      }
                    }}
                    className="w-full h-full object-contain rounded-lg"
                  />
                  <div className="absolute top-3 left-3 bg-[#3b0912] text-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow z-10">
                    Banner {banner.banner_number || index + 1}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <h3 className="text-sm font-serif font-bold text-[#3b0912] truncate">
                    {banner.title || `Banner ${index + 1}`}
                  </h3>
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(banner)}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <FontAwesomeIcon icon={faPen} className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBanner(banner.id)}
                    className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <FontAwesomeIcon icon={faTrashCan} className="w-3 h-3" />{" "}
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* POP-UP MODAL EDIT BANNER */}
      {isEditModalOpen && selectedBanner && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-serif font-bold text-[#3b0912]">
                Edit Banner Promosi
              </h3>
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <form onSubmit={handleUpdateBannerSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-gray-600 mb-1 block">
                  Judul / Nama Banner (Internal)
                </label>
                <input
                  type="text"
                  required
                  value={selectedBanner.title}
                  onChange={(e) =>
                    setSelectedBanner({
                      ...selectedBanner,
                      title: e.target.value,
                    })
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs text-gray-800 focus:outline-none focus:border-[#3b0912]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-gray-600 mb-1 block">
                  Nomor Urut Tampil
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={selectedBanner.banner_number}
                  onChange={(e) =>
                    setSelectedBanner({
                      ...selectedBanner,
                      banner_number: parseInt(e.target.value, 10) || 1,
                    })
                  }
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs text-gray-800 focus:outline-none focus:border-[#3b0912]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-gray-600 mb-1 block">
                  Ganti Gambar Banner (Opsional)
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative w-20 h-14 rounded-lg overflow-hidden shrink-0 bg-gray-100 border flex items-center justify-center">
                    <img
                      src={editPreviewUrl}
                      alt="Current"
                      onError={(e) => {
                        const imgEl = e.currentTarget;
                        if (
                          imgEl.src !==
                          window.location.origin + FALLBACK_BANNER_IMAGE
                        ) {
                          imgEl.src = FALLBACK_BANNER_IMAGE;
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setNewImageFile(e.target.files[0]);
                      }
                    }}
                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#3b0912] file:text-amber-200 hover:file:bg-[#5c0f1c] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseEditModal}
                  className="px-5 py-3 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-200 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}