// src/app/admin/dashboard/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import BannerManagementSection from "@/components/BannerManagementSection";
import type { Product } from "@/types";

interface StoreInfo {
  store_name: string;
  store_label: string;
  store_logo_url: string;
}

const DEFAULT_LOGO_PREVIEW = "/logo.jpeg";
const UPLOAD_TIMEOUT_MS = 12000;

function normalizeDriveImageUrl(url?: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return DEFAULT_LOGO_PREVIEW;
  if (trimmed.startsWith("blob:")) return trimmed;

  const lh3Match = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return `https://lh3.googleusercontent.com/d/${lh3Match[1]}`;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (trimmed.includes("drive.google.com") && queryMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${queryMatch[1]}`;
  }

  return trimmed;
}

function extractUploadedUrl(result: any): string {
  const raw =
    result?.url ||
    result?.publicUrl ||
    result?.imageUrl ||
    result?.viewLink ||
    result?.webViewLink ||
    result?.webContentLink ||
    result?.data?.url ||
    result?.data?.publicUrl ||
    (result?.fileId ? `https://lh3.googleusercontent.com/d/${result.fileId}` : "") ||
    (result?.id && typeof result.id === "string" && result.id.length > 15
      ? `https://lh3.googleusercontent.com/d/${result.id}`
      : "");

  return typeof raw === "string" ? normalizeDriveImageUrl(raw) : "";
}

async function compressLogoImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxSize = 512;
      let { width, height } = img;

      if (width > maxSize || height > maxSize) {
        if (width >= height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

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
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(
            new File([blob], `${baseName}-logo.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            })
          );
        },
        "image/jpeg",
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

// Kumpulan Ikon Garis Minimalis untuk Tombol Aksi
function IconSliders({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

function IconArrowRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function IconSave({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}

function IconUpload({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconSpinner({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={`${className} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export default function AdminDashboardPage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [totalCategories, setTotalCategories] = useState<number>(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingStore, setSavingStore] = useState<boolean>(false);
  const [uploadingLogo, setUploadingLogo] = useState<boolean>(false);
  const [notification, setNotification] = useState<string>("");

  const blobPreviewRef = useRef<string | null>(null);

  const [storeInfo, setStoreInfo] = useState<StoreInfo>({
    store_name: "Surya Snack",
    store_label: "Oleh - Oleh Khas Banyuwangi",
    store_logo_url: DEFAULT_LOGO_PREVIEW,
  });

  useEffect(() => {
    return () => {
      if (blobPreviewRef.current) {
        URL.revokeObjectURL(blobPreviewRef.current);
      }
    };
  }, []);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);

        const { data: productData } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (productData) {
          setTotalProducts(productData.length);
          const uniqueCategories = new Set(
            productData
              .map((item: any) => item.category || item.kategori)
              .filter(Boolean)
          );
          setTotalCategories(uniqueCategories.size);

          const onlyFeatured = (productData as any[]).filter((item) =>
            Boolean(item.is_popular)
          );
          setFeaturedProducts(onlyFeatured as Product[]);
        }

        const { data: storeData } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", "main")
          .maybeSingle();

        if (storeData) {
          setStoreInfo({
            store_name: storeData.store_name || "Surya Snack",
            store_label: storeData.store_label || "Oleh - Oleh Khas Banyuwangi",
            store_logo_url: normalizeDriveImageUrl(
              storeData.store_logo_url || storeData.logo_url || DEFAULT_LOGO_PREVIEW
            ),
          });
        }
      } catch (err) {
        console.error("Gagal memuat data dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const handleRemoveFeatured = async (product: any) => {
    if (!product?.id) return;
    setRemovingId(product.id);

    try {
      const { error } = await supabase
        .from("products")
        .update({ is_popular: false })
        .eq("id", product.id);

      if (error) throw error;

      setFeaturedProducts((prev) =>
        prev.filter((item: any) => item.id !== product.id)
      );

      setNotification(
        `"${product.name}" dikeluarkan dari daftar Produk Unggulan.`
      );
      setTimeout(() => setNotification(""), 3500);
    } catch (err: any) {
      alert("Gagal memperbarui produk unggulan: " + (err?.message || err));
    } finally {
      setRemovingId(null);
    }
  };

  const handleUploadLogo = async (file?: File) => {
    if (!file) return;

    const previousUrl = storeInfo.store_logo_url;
    const instantBlobUrl = URL.createObjectURL(file);
    if (blobPreviewRef.current) {
      URL.revokeObjectURL(blobPreviewRef.current);
    }
    blobPreviewRef.current = instantBlobUrl;

    setStoreInfo((prev) => ({
      ...prev,
      store_logo_url: instantBlobUrl,
    }));
    setUploadingLogo(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);

    try {
      const optimizedFile = await compressLogoImage(file);
      const formData = new FormData();
      formData.append("file", optimizedFile);
      formData.append("image", optimizedFile);
      formData.append("folder", "store-logo");
      formData.append("target", "google-drive");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const result = await res.json().catch(() => ({}));
      const uploadedUrl = extractUploadedUrl(result);

      if (!res.ok || !uploadedUrl) {
        throw new Error(
          result?.error || result?.message || "Gagal mengunggah logo ke Google Drive."
        );
      }

      if (blobPreviewRef.current) {
        URL.revokeObjectURL(blobPreviewRef.current);
        blobPreviewRef.current = null;
      }

      setStoreInfo((prev) => ({
        ...prev,
        store_logo_url: uploadedUrl,
      }));

      setNotification(
        "Logo berhasil diunggah ke Google Drive. Klik Simpan Perubahan untuk menerapkan."
      );
      setTimeout(() => setNotification(""), 4000);
    } catch (err: any) {
      if (blobPreviewRef.current) {
        URL.revokeObjectURL(blobPreviewRef.current);
        blobPreviewRef.current = null;
      }
      setStoreInfo((prev) => ({
        ...prev,
        store_logo_url: previousUrl,
      }));

      const message =
        err?.name === "AbortError"
          ? "Upload terlalu lama (timeout). Coba kompres foto atau tempel link Google Drive langsung."
          : err?.message || err;
      alert("Gagal mengunggah logo: " + message);
    } finally {
      clearTimeout(timeoutId);
      setUploadingLogo(false);
    }
  };

  const handleSaveStore = async () => {
    if (storeInfo.store_logo_url.startsWith("blob:")) {
      alert("Tunggu proses upload logo ke Google Drive selesai terlebih dahulu.");
      return;
    }

    setSavingStore(true);
    try {
      const normalizedLogo = normalizeDriveImageUrl(
        storeInfo.store_logo_url || DEFAULT_LOGO_PREVIEW
      );

      const basePayload: Record<string, any> = {
        id: "main",
        store_name: storeInfo.store_name || "Surya Snack",
        store_label: storeInfo.store_label,
      };

      let { error } = await supabase
        .from("store_settings")
        .upsert({ ...basePayload, store_logo_url: normalizedLogo });

      if (error && error.message?.toLowerCase().includes("column")) {
        const retry = await supabase.from("store_settings").upsert(basePayload);
        error = retry.error;
        if (!error) {
          alert(
            "Nama & label tersimpan, tapi kolom 'store_logo_url' belum ada di tabel store_settings. Tambahkan kolom store_logo_url (text) di Supabase agar logo tersimpan."
          );
        }
      }

      if (error) {
        throw new Error(`${error.message} (${error.code || "400"})`);
      }

      setStoreInfo((prev) => ({
        ...prev,
        store_logo_url: normalizedLogo,
      }));

      setNotification("Informasi Toko & Logo berhasil disimpan.");
      setTimeout(() => setNotification(""), 4000);
    } catch (error: any) {
      alert("Gagal menyimpan: " + (error?.message || error));
    } finally {
      setSavingStore(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 space-y-6 md:space-y-8 bg-[#FAF8F5] min-h-full text-[#231B16] selection:bg-[#4A0810] selection:text-amber-100">
      {/* ================= HEADER MODERN BERSIH ================= */}
      <div className="bg-white border border-stone-200/90 p-6 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5">
          <span className="inline-block text-xs font-semibold text-[#8C5613]">
            Panel Administrator
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#3b0912]">
            Ringkasan Toko &amp; Katalog
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5A4E] max-w-2xl leading-relaxed">
            Kelola produk unggulan beranda, identitas toko pada navigasi, serta banner promosi utama Surya Snack.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            href="/admin/pengaturan"
            className="group inline-flex items-center justify-center gap-2 bg-white hover:bg-[#FAF8F5] text-[#3b0912] border border-stone-300 hover:border-[#4A0810]/50 text-xs font-semibold px-5 py-3 rounded-xl transition-all cursor-pointer"
          >
            <IconSliders className="w-4 h-4 text-[#8C5613] shrink-0" />
            <span>Pengaturan Halaman</span>
          </Link>

          <Link
            href="/admin/produk"
            className="group inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 text-xs font-semibold px-5 py-3 rounded-xl transition-all shadow-sm border border-amber-300/20 cursor-pointer"
          >
            <span>Kelola Produk</span>
            <IconArrowRight className="w-4 h-4 text-amber-300 transition-transform group-hover:translate-x-1 shrink-0" />
          </Link>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50/95 border border-emerald-200 text-emerald-900 px-5 py-3.5 rounded-2xl text-xs font-medium">
          {notification}
        </div>
      )}

      {/* ================= METRIK RINGKAS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white border border-stone-200/90 p-5 sm:p-6 rounded-2xl shadow-[0_6px_20px_-14px_rgba(35,27,22,0.05)] space-y-1.5">
          <p className="text-xs font-semibold text-[#6B5A4E]">
            Total Produk
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#3b0912]">
            {loading ? "—" : totalProducts}
          </h3>
          <p className="text-[11px] text-[#8A7B70]">Item terdaftar</p>
        </div>

        <div className="bg-white border border-stone-200/90 p-5 sm:p-6 rounded-2xl shadow-[0_6px_20px_-14px_rgba(35,27,22,0.05)] space-y-1.5">
          <p className="text-xs font-semibold text-[#6B5A4E]">
            Produk Unggulan
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#3b0912]">
            {loading ? "—" : featuredProducts.length}
          </h3>
          <p className="text-[11px] text-[#8A7B70]">Tampil di beranda</p>
        </div>

        <div className="bg-white border border-stone-200/90 p-5 sm:p-6 rounded-2xl shadow-[0_6px_20px_-14px_rgba(35,27,22,0.05)] space-y-1.5">
          <p className="text-xs font-semibold text-[#6B5A4E]">
            Kategori
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#3b0912]">
            {loading ? "—" : totalCategories}
          </h3>
          <p className="text-[11px] text-[#8A7B70]">Varian pengelompokan</p>
        </div>

        <div className="bg-white border border-stone-200/90 p-5 sm:p-6 rounded-2xl shadow-[0_6px_20px_-14px_rgba(35,27,22,0.05)] space-y-1.5">
          <p className="text-xs font-semibold text-[#6B5A4E]">
            Status Layanan
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-700">
            Aktif
          </h3>
          <p className="text-[11px] text-[#8A7B70]">Terhubung ke database</p>
        </div>
      </div>

      {/* ================= PRODUK UNGGULAN AKTIF ================= */}
      <div className="bg-white border border-stone-200/90 p-6 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200/80 pb-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#3b0912]">
              Produk Unggulan ({featuredProducts.length})
            </h2>
            <p className="text-xs text-[#6B5A4E]">
              Geser ke samping untuk meninjau produk unggulan yang sedang tampil di halaman depan.
            </p>
          </div>
          <Link
            href="/admin/produk"
            className="group inline-flex items-center gap-1.5 text-[#4A0810] hover:text-[#8C5613] text-xs font-bold transition-colors w-fit shrink-0"
          >
            <span>Atur di Kelola Produk</span>
            <IconArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 shrink-0" />
          </Link>
        </div>

        {loading ? (
          <div className="py-10 text-center text-[#6B5A4E] text-xs flex items-center justify-center gap-2">
            <IconSpinner className="w-4 h-4 text-[#4A0810]" />
            <span>Memuat daftar produk unggulan...</span>
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="py-10 px-6 text-center text-[#6B5A4E] text-xs bg-[#FAF8F5] rounded-2xl border border-stone-200/80">
            Belum ada produk unggulan aktif. Tandai produk sebagai unggulan melalui menu Kelola Produk.
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-4 pb-3 snap-x snap-mandatory">
            {featuredProducts.map((item: any) => {
              const isBusy = removingId === item.id;
              const imgSrc =
                item.image_url ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";

              return (
                <div
                  key={item.id}
                  className="min-w-68 sm:min-w-76 snap-start shrink-0 p-4 rounded-2xl border border-stone-200/90 bg-[#FAF8F5] hover:border-[#8C5613]/40 transition-colors flex items-center justify-between gap-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={imgSrc}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200 bg-white"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
                      }}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-[#231B16] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-medium text-[#6B5A4E] truncate">
                        {item.category || "Makanan"}
                        {item.price !== null && item.price !== undefined
                          ? ` • Rp ${Number(item.price).toLocaleString("id-ID")}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemoveFeatured(item)}
                    title="Keluarkan dari produk unggulan"
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 transition shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? "Proses..." : "Lepas"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= INFORMASI TOKO & LOGO NAVBAR ================= */}
      <div className="bg-white border border-stone-200/90 p-6 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 pb-5">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#3b0912]">
              Informasi Toko &amp; Logo Navigasi
            </h2>
            <p className="text-xs text-[#6B5A4E]">
              Atur nama brand, sub-label, dan logo utama yang tampil pada bagian atas website.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveStore}
            disabled={savingStore || uploadingLogo}
            className="inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-semibold py-2.5 px-5 rounded-xl text-xs transition-all cursor-pointer shadow-sm disabled:opacity-50 border border-amber-300/20 self-start sm:self-auto"
          >
            {savingStore ? (
              <IconSpinner className="w-4 h-4 text-amber-300" />
            ) : (
              <IconSave className="w-4 h-4 text-amber-300" />
            )}
            <span>{savingStore ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 bg-[#FAF8F5] border border-stone-200/80 rounded-2xl space-y-5">
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            <div>
              <label className="text-xs font-semibold text-[#4A3F38] mb-1.5 block">
                Nama Toko
              </label>
              <input
                type="text"
                value={storeInfo.store_name}
                onChange={(e) =>
                  setStoreInfo({ ...storeInfo, store_name: e.target.value })
                }
                className="w-full bg-white border border-stone-300/90 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#231B16] focus:outline-none focus:border-[#4A0810] transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A3F38] mb-1.5 block">
                Label / Sub-Teks Toko
              </label>
              <input
                type="text"
                value={storeInfo.store_label}
                onChange={(e) =>
                  setStoreInfo({ ...storeInfo, store_label: e.target.value })
                }
                className="w-full bg-white border border-stone-300/90 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#231B16] focus:outline-none focus:border-[#4A0810] transition-colors"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={normalizeDriveImageUrl(storeInfo.store_logo_url)}
              alt="Preview Logo Toko"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = DEFAULT_LOGO_PREVIEW;
              }}
              className="w-16 h-16 rounded-2xl object-cover border border-stone-200 bg-white shrink-0 shadow-2xs"
            />

            <div className="flex-1 space-y-2">
              <label className="text-xs font-semibold text-[#4A3F38] block">
                Logo Toko (Unggah ke Google Drive atau Tempel Tautan)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={storeInfo.store_logo_url}
                  onChange={(e) =>
                    setStoreInfo({
                      ...storeInfo,
                      store_logo_url: e.target.value,
                    })
                  }
                  placeholder="/logo.jpeg atau link Google Drive"
                  className="flex-1 bg-white border border-stone-300/90 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#231B16] focus:outline-none focus:border-[#4A0810] transition-colors"
                />
                <label className="inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-100 text-[#3b0912] border border-stone-300 font-semibold px-4 py-2.5 rounded-xl text-xs cursor-pointer transition shrink-0">
                  {uploadingLogo ? (
                    <IconSpinner className="w-4 h-4 text-[#4A0810]" />
                  ) : (
                    <IconUpload className="w-4 h-4 text-[#8C5613]" />
                  )}
                  <span>{uploadingLogo ? "Mengunggah..." : "Unggah Logo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingLogo}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadLogo(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= KELOLA BANNER PROMOSI ================= */}
      <div className="bg-white border border-stone-200/90 p-6 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6">
        <div className="border-b border-stone-200/80 pb-5 space-y-1">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#3b0912]">
            Kelola Banner Promosi
          </h2>
          <p className="text-xs text-[#6B5A4E]">
            Atur gambar dan informasi promo yang muncul pada halaman utama website.
          </p>
        </div>
        <BannerManagementSection />
      </div>
    </div>
  );
}