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

type AdminProduct = Product & Record<string, any>;
type ActiveTab = "overview" | "identity" | "banners";

const DEFAULT_LOGO_PREVIEW = "/logo.jpeg";
const UPLOAD_TIMEOUT_MS = 12000;

function normalizeDriveImageUrl(url?: string | null): string {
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

function extractUploadedUrl(result: Record<string, any> | null | undefined): string {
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

function IconArrowRight({ className = "w-3.5 h-3.5" }: { className?: string }) {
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

function IconSave({ className = "w-3.5 h-3.5" }: { className?: string }) {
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

function IconUpload({ className = "w-3.5 h-3.5" }: { className?: string }) {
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

function IconSpinner({ className = "w-3.5 h-3.5" }: { className?: string }) {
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
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [featuredProducts, setFeaturedProducts] = useState<AdminProduct[]>([]);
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
    store_label: "Oleh-Oleh Khas Banyuwangi",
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
          const typedProducts = productData as AdminProduct[];
          setTotalProducts(typedProducts.length);
          const uniqueCategories = new Set(
            typedProducts
              .map((item) => item.category || item.kategori)
              .filter(Boolean)
          );
          setTotalCategories(uniqueCategories.size);

          const onlyFeatured = typedProducts.filter((item) =>
            Boolean(item.is_popular)
          );
          setFeaturedProducts(onlyFeatured);
        }

        const { data: storeData } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", "main")
          .maybeSingle();

        if (storeData) {
          setStoreInfo({
            store_name: storeData.store_name || "Surya Snack",
            store_label: storeData.store_label || "Oleh-Oleh Khas Banyuwangi",
            store_logo_url: normalizeDriveImageUrl(
              storeData.store_logo_url || storeData.logo_url || DEFAULT_LOGO_PREVIEW
            ),
          });
        }
      } catch (err) {
        console.error("Gagal memuat data etalase:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const handleRemoveFeatured = async (product: AdminProduct) => {
    if (!product?.id) return;
    setRemovingId(String(product.id));

    try {
      const { error } = await supabase
        .from("products")
        .update({ is_popular: false })
        .eq("id", product.id);

      if (error) throw error;

      setFeaturedProducts((prev) =>
        prev.filter((item) => item.id !== product.id)
      );

      setNotification(
        `"${product.name}" telah dilepas dari kurasi unggulan beranda.`
      );
      setTimeout(() => setNotification(""), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      alert("Maaf, pembaruan kurasi unggulan belum berhasil: " + msg);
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

      const result = (await res.json().catch(() => ({}))) as Record<string, any>;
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
        "Logo pilihan sudah terunggah. Silakan klik Simpan Perubahan agar tampil di etalase."
      );
      setTimeout(() => setNotification(""), 4000);
    } catch (err: unknown) {
      if (blobPreviewRef.current) {
        URL.revokeObjectURL(blobPreviewRef.current);
        blobPreviewRef.current = null;
      }
      setStoreInfo((prev) => ({
        ...prev,
        store_logo_url: previousUrl,
      }));

      const errObj = err as { name?: string; message?: string };
      const message =
        errObj?.name === "AbortError"
          ? "Unggahan melebihi batas waktu. Coba kompres gambar atau tempel tautan Google Drive secara langsung."
          : errObj?.message || String(err);
      alert("Maaf, logo gagal diunggah: " + message);
    } finally {
      clearTimeout(timeoutId);
      setUploadingLogo(false);
    }
  };

  const handleSaveStore = async () => {
    if (storeInfo.store_logo_url.startsWith("blob:")) {
      alert("Mohon tunggu hingga proses unggah logo selesai terlebih dahulu.");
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
            "Nama dan label brand sudah tersimpan, namun kolom 'store_logo_url' belum tersedia pada tabel store_settings."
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

      setNotification("Identitas dan logo Surya Snack telah diperbarui.");
      setTimeout(() => setNotification(""), 4000);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      alert("Maaf, perubahan belum dapat disimpan: " + msg);
    } finally {
      setSavingStore(false);
    }
  };

  const tabs: { id: ActiveTab; label: string; badge?: string }[] = [
    {
      id: "overview",
      label: "Ringkasan & Unggulan",
      badge: loading ? undefined : String(featuredProducts.length),
    },
    { id: "identity", label: "Identitas & Logo" },
    { id: "banners", label: "Banner Promosi" },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-290 mx-auto space-y-5 bg-[#FAF7F2] min-h-full text-[#231914] font-['Plus_Jakarta_Sans',sans-serif] transition-all duration-500 ease-out">
      {/* ================= KOP BUKU KATALOG / HEADER ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#4A0810] leading-tight">
              Etalase Surya Snack
            </h1>
            <p className="text-xs sm:text-[13px] text-[#6E5E53] mt-1 leading-relaxed">
              Merawat cerita rasa khas Banyuwangi—mengatur kurasi makanan &amp; minuman (termasuk kemasan Mika Bagiak 500g dan aneka kripik), identitas toko, serta sorotan promosi.
            </p>
          </div>

          <Link
            href="/admin/produk"
            className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors duration-300 shrink-0 w-full sm:w-auto"
          >
            <span>Buka Katalog</span>
            <IconArrowRight />
          </Link>
        </div>

        {/* Baris Metrik Ringkas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div className="bg-[#FAF7F2] border border-[#E6D7BE] px-3.5 py-2.5 rounded-xl flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#6E5E53] truncate">Koleksi Rasa</span>
            <span className="text-base font-extrabold text-[#4A0810] shrink-0">
              {loading ? "—" : totalProducts}
            </span>
          </div>
          <div className="bg-[#FAF7F2] border border-[#E6D7BE] px-3.5 py-2.5 rounded-xl flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#6E5E53] truncate">Pilihan Utama</span>
            <span className="text-base font-extrabold text-[#4A0810] shrink-0">
              {loading ? "—" : featuredProducts.length}
            </span>
          </div>
          <div className="bg-[#FAF7F2] border border-[#E6D7BE] px-3.5 py-2.5 rounded-xl flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#6E5E53] truncate">Ragam Sajian</span>
            <span className="text-base font-extrabold text-[#4A0810] shrink-0">
              {loading ? "—" : totalCategories}
            </span>
          </div>
          <div className="bg-[#FAF7F2] border border-[#E6D7BE] px-3.5 py-2.5 rounded-xl flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#6E5E53] truncate">Etalase</span>
            <span className="text-xs font-extrabold text-[#15803D] shrink-0">Siap Disapa</span>
          </div>
        </div>

        {/* Navigasi Tab Halaman */}
        <div
          role="tablist"
          aria-label="Halaman Buku Etalase"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#E6D7BE]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer border ${
                  isActive
                    ? "bg-[#4A0810] text-white border-[#4A0810]"
                    : "bg-[#F3ECE0] text-[#4A0810] border-[#E6D7BE] hover:bg-[#E6D7BE]/60"
                }`}
              >
                <span className="truncate">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isActive
                        ? "bg-[#B45309] text-white"
                        : "bg-[#FFFFFF] text-[#4A0810] border border-[#E6D7BE]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {notification && (
        <div className="bg-[#FFFFFF] border border-[#B45309] text-[#231914] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#15803D] shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* ================= TAB 1: RINGKASAN & UNGGULAN ================= */}
      {activeTab === "overview" && (
        <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D7BE] pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                Kurasi Favorit
              </span>
              <h2 className="text-lg font-bold text-[#4A0810]">
                Sajian Unggulan di Beranda ({featuredProducts.length})
              </h2>
            </div>
            <Link
              href="/admin/produk"
              className="text-xs font-semibold text-[#4A0810] hover:text-[#B45309] inline-flex items-center gap-1"
            >
              <span>Lihat Katalog</span>
              <IconArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 rounded-xl bg-[#F3ECE0]" />
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-xl bg-[#F3ECE0] border border-[#E6D7BE] space-y-2">
              <p className="text-xs text-[#6E5E53]">
                Belum ada sajian unggulan yang disematkan pada beranda saat ini.
              </p>
              <Link
                href="/admin/produk"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4A0810] hover:text-[#B45309]"
              >
                <span>Pilih Sajian di Katalog</span>
                <IconArrowRight />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {featuredProducts.map((item) => {
                const isBusy = removingId === String(item.id);
                const imgSrc =
                  item.image_url ||
                  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
                const packagingText =
                  item.packaging || item.kemasan || item.weight || item.berat || "";

                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-[#E6D7BE] bg-[#FAF7F2] flex items-center justify-between gap-2.5 min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={imgSrc}
                        alt={item.name}
                        className="w-14 h-11 sm:w-16 sm:h-12 rounded-lg object-cover border border-[#E6D7BE] bg-[#FFFFFF] shrink-0"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-[#F3ECE0] border border-[#E6D7BE] text-[10px] font-bold text-[#4A0810] capitalize">
                            {item.category || "makanan"}
                          </span>
                          {packagingText && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E6D7BE] text-[10px] text-[#6E5E53] truncate max-w-24">
                              {packagingText}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#4A0810] truncate mt-0.5">
                          {item.name}
                        </p>
                        {item.price !== null && item.price !== undefined && (
                          <p className="text-[11px] font-bold text-[#B45309] truncate">
                            Rp {Number(item.price).toLocaleString("id-ID")}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveFeatured(item)}
                      className="min-h-11 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FFFFFF] hover:bg-[#F3ECE0] text-[#4A0810] border border-[#E6D7BE] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? "..." : "Lepas"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: IDENTITAS & LOGO ================= */}
      {activeTab === "identity" && (
        <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6D7BE] pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                Jejak &amp; Ciri Khas
              </span>
              <h2 className="text-lg font-bold text-[#4A0810]">
                Identitas &amp; Logo Surya Snack
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSaveStore}
              disabled={savingStore || uploadingLogo}
              className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50 w-full sm:w-auto"
            >
              {savingStore ? <IconSpinner /> : <IconSave />}
              <span>{savingStore ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-5 p-3 rounded-xl bg-[#F3ECE0] border border-[#E6D7BE] space-y-2">
              <div className="aspect-4/3 w-full rounded-xl overflow-hidden bg-[#FFFFFF] border border-[#E6D7BE]">
                <img
                  src={normalizeDriveImageUrl(storeInfo.store_logo_url)}
                  alt="Pratinjau Logo Surya Snack"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_LOGO_PREVIEW;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-0.5">
                <p className="text-xs font-bold text-[#4A0810] truncate">
                  {storeInfo.store_name || "Surya Snack"}
                </p>
                <p className="text-[11px] text-[#6E5E53] truncate">
                  {storeInfo.store_label}
                </p>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3 min-w-0">
              <div>
                <label className="text-xs font-semibold text-[#231914] mb-1 block">
                  Nama Rumah Oleh-Oleh
                </label>
                <input
                  type="text"
                  value={storeInfo.store_name}
                  onChange={(e) =>
                    setStoreInfo({ ...storeInfo, store_name: e.target.value })
                  }
                  className="w-full min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs text-[#231914] focus:outline-none focus:border-[#4A0810]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#231914] mb-1 block">
                  Slogan / Keterangan Khas Daerah
                </label>
                <input
                  type="text"
                  value={storeInfo.store_label}
                  onChange={(e) =>
                    setStoreInfo({ ...storeInfo, store_label: e.target.value })
                  }
                  className="w-full min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs text-[#231914] focus:outline-none focus:border-[#4A0810]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#231914] mb-1 block">
                  Tautan Foto / Logo (Google Drive atau Berkas Lokal)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={storeInfo.store_logo_url}
                    onChange={(e) =>
                      setStoreInfo({
                        ...storeInfo,
                        store_logo_url: e.target.value,
                      })
                    }
                    placeholder="/logo.jpeg atau tautan Google Drive"
                    className="flex-1 min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs text-[#231914] focus:outline-none focus:border-[#4A0810]"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/70 text-[#4A0810] border border-[#E6D7BE] font-semibold px-3.5 py-2 rounded-xl text-xs cursor-pointer transition-colors shrink-0">
                    {uploadingLogo ? <IconSpinner /> : <IconUpload />}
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
      )}

      {/* ================= TAB 3: BANNER PROMOSI ================= */}
      {activeTab === "banners" && (
        <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-6 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-4">
          <div className="border-b border-[#E6D7BE] pb-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
              Sorotan Etalase
            </span>
            <h2 className="text-lg font-bold text-[#4A0810]">
              Banner &amp; Kabar Spesial
            </h2>
            <p className="text-xs text-[#6E5E53]">
              Sajikan foto dan informasi hangat yang menyambut tamu di beranda Surya Snack.
            </p>
          </div>
          <BannerManagementSection />
        </div>
      )}
    </div>
  );
}