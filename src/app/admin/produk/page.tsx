"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTrashCan,
  faBoxesStacked,
  faCheckCircle,
  faArrowLeft,
  faPenToSquare,
  faSearch,
  faChevronLeft,
  faChevronRight,
  faStar,
  faAward,
  faEye,
  faEyeSlash,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@/types";

type CategoryFilter = "Semua" | "Makanan" | "Minuman";
type VisibilityFilter = "Semua" | "Tampil" | "Disembunyikan";

const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F3ECE0"/>
      <text x="200" y="145" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#4A0810">SURYA SNACK</text>
      <text x="200" y="170" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#8C5613">Gambar Belum Tersedia</text>
    </svg>`
  );

function formatAutoNumber(index: number): string {
  return String(index + 1).padStart(3, "0");
}

function extractDriveFileId(url: string): string | null {
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return fileMatch[1];

  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return lh3Match[1];

  const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (
    (url.includes("drive.google.com") || url.includes("googleusercontent.com")) &&
    idParamMatch?.[1]
  ) {
    return idParamMatch[1];
  }

  return null;
}

function buildImageCandidatesFromUrl(rawUrl: string): string[] {
  const raw = typeof rawUrl === "string" ? rawUrl.trim() : "";
  const candidates: string[] = [];

  if (raw) {
    const driveId = extractDriveFileId(raw);
    if (driveId) {
      candidates.push(`https://lh3.googleusercontent.com/d/${driveId}`);
      candidates.push(`https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`);
      candidates.push(`https://drive.google.com/uc?export=view&id=${driveId}`);
    } else if (
      raw.startsWith("http://") ||
      raw.startsWith("https://") ||
      raw.startsWith("/") ||
      raw.startsWith("data:")
    ) {
      candidates.push(raw);
    }
  }

  candidates.push(FALLBACK_PRODUCT_IMG);
  return Array.from(new Set(candidates));
}

function getRawProductImage(item: any): string {
  if (!item || typeof item !== "object") return "";
  const variants = Array.isArray(item.variants) ? item.variants : [];
  const preferredVariant =
    variants.find(
      (v: any) =>
        v?.is_active !== false &&
        v?.isActive !== false &&
        (v?.image_url || v?.image)
    ) || variants.find((v: any) => v?.image_url || v?.image);

  const firstVariantImg =
    preferredVariant?.image_url || preferredVariant?.image || "";

  const raw =
    item.image_url ||
    item.image ||
    item.img_url ||
    item.thumbnail ||
    firstVariantImg ||
    "";

  return typeof raw === "string" ? raw.trim() : "";
}

function buildProductImageCandidates(item: any): string[] {
  return buildImageCandidatesFromUrl(getRawProductImage(item));
}

function ProductThumb({
  item,
  className = "",
}: {
  item: any;
  className?: string;
}) {
  const candidates = React.useMemo(() => buildProductImageCandidates(item), [item]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [candidates]);

  const src = candidates[idx] || FALLBACK_PRODUCT_IMG;

  return (
    <img
      src={src}
      alt={item?.name || "Produk"}
      referrerPolicy="no-referrer"
      onError={() => {
        if (idx + 1 < candidates.length) {
          setIdx((prev) => prev + 1);
        }
      }}
      className={className}
    />
  );
}

function VariantThumb({
  variant,
  fallbackItem,
  className = "",
}: {
  variant: any;
  fallbackItem?: any;
  className?: string;
}) {
  const candidates = React.useMemo(() => {
    const rawVariantImg =
      typeof (variant?.image_url || variant?.image) === "string"
        ? String(variant?.image_url || variant?.image).trim()
        : "";
    if (rawVariantImg) {
      return buildImageCandidatesFromUrl(rawVariantImg);
    }
    return buildProductImageCandidates(fallbackItem);
  }, [variant, fallbackItem]);

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [candidates]);

  const src = candidates[idx] || FALLBACK_PRODUCT_IMG;

  return (
    <img
      src={src}
      alt={variant?.name || "Varian"}
      referrerPolicy="no-referrer"
      onError={() => {
        if (idx + 1 < candidates.length) {
          setIdx((prev) => prev + 1);
        }
      }}
      className={className}
    />
  );
}

function isProductVisible(item: any): boolean {
  if (item?.is_active === false || item?.isActive === false) return false;
  return true;
}

function getVariantStats(item: any) {
  const list = Array.isArray(item?.variants) ? item.variants : [];
  const hidden = list.filter(
    (v: any) => v?.is_active === false || v?.isActive === false
  ).length;
  return {
    total: list.length,
    hidden,
    active: list.length - hidden,
  };
}

function isProductBestSeller(item: any): boolean {
  return (
    Boolean(item?.is_best_seller) ||
    Boolean(item?.isBestSeller) ||
    (typeof item?.badge === "string" &&
      item.badge.trim().toLowerCase() === "best seller")
  );
}

function getBestSellerReason(item: any): string {
  return (
    item?.best_seller_reason ||
    item?.bestSellerReason ||
    item?.best_seller_note ||
    ""
  );
}

function getPackagingLabel(item: any): string {
  const pkg = item?.packaging || item?.kemasan || item?.packaging_standard || "";
  const wt = item?.weight || item?.berat || "";
  if (pkg && wt) return `${pkg} • ${wt}`;
  return pkg || wt || "";
}

function getNormalizedCategory(item: any): string {
  return String(item?.category ?? item?.kategori ?? "")
    .trim()
    .toLowerCase();
}

function matchesCategoryFilter(item: any, filter: CategoryFilter): boolean {
  if (filter === "Semua") return true;
  const cat = getNormalizedCategory(item);
  if (filter === "Makanan") return cat === "makanan";
  if (filter === "Minuman") return cat === "minuman";
  return false;
}

function matchesVisibilityFilter(
  item: any,
  filter: VisibilityFilter
): boolean {
  if (filter === "Semua") return true;
  const visible = isProductVisible(item);
  const { hidden } = getVariantStats(item);
  if (filter === "Tampil") return visible;
  return !visible || hidden > 0;
}

export default function AdminProdukPage() {
  const router = useRouter();
  const isAuthorized = useAdminAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("Semua");
  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchProducts = useCallback(async (isSilent = false) => {
    if (isSilent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg("");

    try {
      const { data, error } = await supabase
        .from("products")
        .select("*, variants:variant_products(*)")
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        setProducts(data);
        return;
      }

      const fallback = await supabase.from("products").select("*");
      if (fallback.error) {
        throw fallback.error;
      }

      const rawProducts = Array.isArray(fallback.data) ? fallback.data : [];
      const variantRes = await supabase.from("variant_products").select("*");
      const allVariants = Array.isArray(variantRes.data) ? variantRes.data : [];

      const merged = rawProducts
        .map((prod: any) => ({
          ...prod,
          variants: allVariants.filter(
            (v: any) => String(v.product_id) === String(prod.id)
          ),
        }))
        .sort((a: any, b: any) => {
          const timeA = a?.created_at ? new Date(a.created_at).getTime() : 0;
          const timeB = b?.created_at ? new Date(b.created_at).getTime() : 0;
          return timeB - timeA;
        });

      setProducts(merged);
    } catch (err: any) {
      console.error("Gagal memuat katalog produk:", err?.message || err);
      setErrorMsg(
        "Gagal memuat daftar produk terbaru: " +
          (err?.message || "Kesalahan jaringan")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    void fetchProducts(false);
  }, [isAuthorized, fetchProducts]);

  useEffect(() => {
    if (!isAuthorized) return;

    const handleRevalidate = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
        void fetchProducts(true);
      }
    };

    const handlePageShow = () => {
      router.refresh();
      void fetchProducts(true);
    };

    window.addEventListener("focus", handleRevalidate);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", handleRevalidate);

    return () => {
      window.removeEventListener("focus", handleRevalidate);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleRevalidate);
    };
  }, [isAuthorized, fetchProducts, router]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, visibilityFilter]);

  useEffect(() => {
    const handleWheelOnNumberInput = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement &&
        target.type === "number" &&
        document.activeElement === target
      ) {
        target.blur();
      }
    };

    window.addEventListener("wheel", handleWheelOnNumberInput, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheelOnNumberInput);
    };
  }, []);

  if (!isAuthorized) {
    return null;
  }

  const handleOpenAddModal = () => {
    router.push("/admin/produk/tambah");
  };

  const handleOpenEditModal = (item: any) => {
    if (!item || !item.id) {
      alert("Data produk tidak valid atau tidak ditemukan.");
      return;
    }
    router.push(`/admin/produk/edit/${encodeURIComponent(String(item.id))}`);
  };

  const handleOpenEditVariant = (item: any, variant: any) => {
    if (!item || !item.id) {
      alert("Data produk tidak valid atau tidak ditemukan.");
      return;
    }
    const variantParam =
      variant?.id !== undefined && variant?.id !== null
        ? `?variantId=${encodeURIComponent(String(variant.id))}`
        : "";
    router.push(
      `/admin/produk/edit/${encodeURIComponent(String(item.id))}${variantParam}`
    );
  };

  const handleToggleVisibility = async (item: any) => {
    if (!item?.id) return;
    const currentlyVisible = isProductVisible(item);
    const nextActive = !currentlyVisible;

    setProducts((prev) =>
      prev.map((p: any) =>
        String(p.id) === String(item.id) ? { ...p, is_active: nextActive } : p
      )
    );

    setSuccessMsg(
      nextActive
        ? `Produk "${item.name}" kembali ditampilkan di katalog.`
        : `Produk "${item.name}" disembunyikan dari katalog pengunjung.`
    );
    setTimeout(() => setSuccessMsg(""), 3500);

    const { error } = await supabase
      .from("products")
      .update({
        is_active: nextActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      setProducts((prev) =>
        prev.map((p: any) =>
          String(p.id) === String(item.id)
            ? { ...p, is_active: currentlyVisible }
            : p
        )
      );
      alert("Gagal mengubah status tampil produk: " + error.message);
    }
  };

  const handleDelete = async (item: any, autoNumber?: string) => {
    const id = item?.id;
    if (id === undefined || id === null || String(id).trim() === "") {
      alert("Data produk tidak valid.");
      return;
    }

    const productLabel = item?.name
      ? `"${item.name}"${autoNumber ? ` (No. ${autoNumber})` : ""}`
      : autoNumber
      ? `(No. ${autoNumber})`
      : "";
    if (
      !confirm(
        `Apakah Anda yakin ingin menghapus produk ${productLabel} beserta variannya dari katalog Surya Snack?`
      )
    ) {
      return;
    }

    const stringId = String(id);
    const previousProducts = products;
    setDeletingId(stringId);
    setErrorMsg("");

    setProducts((prev) => prev.filter((p: any) => String(p.id) !== stringId));

    try {
      await supabase.from("variant_products").delete().eq("product_id", id);

      const { error: directDeleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

      if (directDeleteError) {
        const res = await fetch(
          `/api/products?id=${encodeURIComponent(stringId)}`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          }
        );

        const result = await res.json().catch(() => ({}));
        if (!res.ok && result?.success !== true) {
          throw new Error(
            result?.message ||
              result?.error ||
              directDeleteError.message ||
              "Gagal menghapus produk."
          );
        }
      }

      setSuccessMsg(`Produk ${productLabel} telah dihapus dari katalog etalase.`);
      setTimeout(() => setSuccessMsg(""), 3500);
      router.refresh();
    } catch (err: any) {
      setProducts(previousProducts);
      alert("Maaf, produk belum berhasil dihapus: " + (err?.message || String(err)));
    } finally {
      setDeletingId(null);
    }
  };

  const hiddenCount = products.filter(
    (item) => !isProductVisible(item) || getVariantStats(item).hidden > 0
  ).length;
  const visibleCount = products.filter((item) => isProductVisible(item)).length;

  // Pasangkan nomor urut otomatis (001, 002, dst.) sesuai urutan katalog
  const indexedProducts = products.map((item, idx) => ({
    item,
    autoNumber: formatAutoNumber(idx),
  }));

  const baseFilteredProducts = indexedProducts.filter(
    ({ item }: { item: any }) =>
      matchesCategoryFilter(item, categoryFilter) &&
      matchesVisibilityFilter(item, visibilityFilter)
  );

  const normalizedSearchTarget = (() => {
    const rawTrimmed = searchQuery.trim();
    if (!rawTrimmed) return "";
    const prefixMatch = rawTrimmed.match(/^(?:id|no\.?|#)\s*[:#-]?\s*(.*)$/i);
    return (prefixMatch ? prefixMatch[1] : rawTrimmed).trim().toLowerCase();
  })();

  const getMatchingVariants = (item: any, target: string) => {
    if (!target || !Array.isArray(item?.variants)) return [];
    return item.variants.filter((v: any) => {
      const vName = String(v?.name ?? "").toLowerCase();
      const vId = String(v?.id ?? "").toLowerCase();
      return vName.includes(target) || vId.includes(target);
    });
  };

  const filteredProducts = (() => {
    const targetQuery = normalizedSearchTarget;
    if (!targetQuery) {
      return baseFilteredProducts;
    }

    const exactMatches = baseFilteredProducts.filter(
      ({ item, autoNumber }: { item: any; autoNumber: string }) => {
        const prodId = String(item?.id ?? "").trim().toLowerCase();
        const varExact =
          Array.isArray(item?.variants) &&
          item.variants.some(
            (v: any) => String(v?.id ?? "").trim().toLowerCase() === targetQuery
          );
        return (
          prodId === targetQuery ||
          autoNumber.toLowerCase() === targetQuery ||
          varExact
        );
      }
    );
    if (exactMatches.length > 0) {
      return exactMatches;
    }

    const prefixOrIdMatches = baseFilteredProducts.filter(
      ({ item, autoNumber }: { item: any; autoNumber: string }) => {
        const prodId = String(item?.id ?? "").trim().toLowerCase();
        const varMatch =
          Array.isArray(item?.variants) &&
          item.variants.some((v: any) =>
            String(v?.id ?? "").toLowerCase().includes(targetQuery)
          );
        return (
          prodId.startsWith(targetQuery) ||
          prodId.includes(targetQuery) ||
          autoNumber.toLowerCase().includes(targetQuery) ||
          varMatch
        );
      }
    );
    if (prefixOrIdMatches.length > 0) {
      return prefixOrIdMatches;
    }

    return baseFilteredProducts.filter(({ item }: { item: any }) => {
      const reason = getBestSellerReason(item).toLowerCase();
      const packaging = getPackagingLabel(item).toLowerCase();
      const catLabel = getNormalizedCategory(item);
      const nameLabel = String(item?.name ?? "").toLowerCase();
      const variantNames = Array.isArray(item?.variants)
        ? item.variants
            .map((v: any) => String(v?.name ?? "").toLowerCase())
            .join(" ")
        : "";

      return (
        nameLabel.includes(targetQuery) ||
        catLabel.includes(targetQuery) ||
        packaging.includes(targetQuery) ||
        reason.includes(targetQuery) ||
        variantNames.includes(targetQuery)
      );
    });
  })();

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 max-w-290 mx-auto space-y-5 sm:space-y-6 bg-[#FAF7F2] min-h-full text-[#231914] font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden transition-all duration-500 ease-out">
      {/* ================= KOP KATALOG EDITORIAL ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-4 sm:p-7 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 min-h-11 text-xs font-semibold text-[#4A0810] hover:text-[#B45309] transition-colors"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="w-3.5 h-3.5 shrink-0"
            />
            <span>Kembali ke Etalase Admin</span>
          </Link>
          <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#B45309]">
            Katalog &amp; Kemasan • Surya Snack Banyuwangi
          </span>
          <h1 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-4xl font-bold tracking-[-0.02em] text-[#4A0810] leading-tight wrap-break-word">
            Manajemen Katalog Produk
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6E5E53] leading-relaxed max-w-2xl">
            Atur koleksi makanan dan minuman khas Banyuwangi, detail kemasan
            (seperti Mika pada Bagiak 500g dan aneka kripik), harga referensi,
            serta status tampil/sembunyi produk maupun varian tertentu.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto lg:w-fit">
          <button
            type="button"
            onClick={() => void fetchProducts(true)}
            disabled={refreshing}
            className="min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/70 text-[#4A0810] border border-[#E6D7BE] text-xs font-semibold px-4 py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FontAwesomeIcon
              icon={faRotateRight}
              className={`w-3.5 h-3.5 text-[#B45309] shrink-0 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            <span>{refreshing ? "Memuat..." : "Muat Ulang"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all duration-300 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <FontAwesomeIcon
              icon={faPlus}
              className="w-3.5 h-3.5 text-amber-200 shrink-0"
            />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-[#FFFFFF] border border-[#B45309] text-[#231914] px-4 py-3 rounded-xl shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] text-xs font-semibold flex items-start sm:items-center gap-2.5">
          <FontAwesomeIcon
            icon={faCheckCircle}
            className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5 sm:mt-0"
          />
          <span className="wrap-break-word min-w-0">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 px-4 py-3 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* ================= PANEL PENCARIAN, FILTER & DAFTAR PRODUK ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-[#E6D7BE] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <h2 className="text-sm sm:text-lg font-bold text-[#4A0810] flex items-center gap-2 min-w-0">
              <FontAwesomeIcon
                icon={faBoxesStacked}
                className="w-4 h-4 text-[#B45309] shrink-0"
              />
              <span className="truncate">
                Koleksi Katalog ({filteredProducts.length} produk)
              </span>
            </h2>

            <div className="relative w-full md:w-80 shrink-0">
              <span className="inset-y-0 left-0 flex items-center pl-3.5 text-[#6E5E53] pointer-events-none absolute">
                <FontAwesomeIcon icon={faSearch} className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                id="searchQuery"
                name="search_query"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor (001), awalan ID (SO...), nama, atau varian..."
                className="w-full min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
              {(["Semua", "Makanan", "Minuman"] as CategoryFilter[]).map(
                (cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`min-h-11 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer border text-center truncate ${
                        active
                          ? "bg-[#4A0810] text-white border-[#4A0810]"
                          : "bg-[#F3ECE0] text-[#4A0810] border-[#E6D7BE] hover:bg-[#E6D7BE]/60"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                }
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: "Semua", label: `Semua (${products.length})` },
                  { key: "Tampil", label: `Tampil (${visibleCount})` },
                  {
                    key: "Disembunyikan",
                    label: `Disembunyikan (${hiddenCount})`,
                  },
                ] as { key: VisibilityFilter; label: string }[]
              ).map(({ key, label }) => {
                const active = visibilityFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVisibilityFilter(key)}
                    className={`min-h-11 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer border inline-flex items-center justify-center gap-1.5 flex-1 sm:flex-initial ${
                      active
                        ? key === "Disembunyikan"
                          ? "bg-rose-700 text-white border-rose-700"
                          : "bg-[#B45309] text-white border-[#B45309]"
                        : "bg-[#FAF7F2] text-[#6E5E53] border-[#E6D7BE] hover:bg-[#F3ECE0]"
                    }`}
                  >
                    {key === "Disembunyikan" && (
                      <FontAwesomeIcon
                        icon={faEyeSlash}
                        className="w-3 h-3 shrink-0"
                      />
                    )}
                    {key === "Tampil" && (
                      <FontAwesomeIcon
                        icon={faEye}
                        className="w-3 h-3 shrink-0"
                      />
                    )}
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 rounded-[20px] bg-[#F3ECE0] border border-[#E6D7BE]"
              />
            ))}
          </div>
        ) : currentProducts.length === 0 ? (
          <div className="p-8 sm:p-10 text-center text-[#6E5E53] space-y-2">
            <p className="text-sm font-bold text-[#4A0810]">
              Belum ada produk yang sesuai dengan nomor, awalan ID, filter, atau pencarian.
            </p>
            <p className="text-xs text-[#6E5E53]">
              Periksa kembali kata kunci yang diketik atau ganti tab kategori/status.
            </p>
          </div>
        ) : (
          <>
            {/* Tampilan Kartu Responsif untuk HP & Tablet Kecil (< 768px) */}
            <div className="md:hidden divide-y divide-[#E6D7BE]">
              {currentProducts.map(
                ({ item, autoNumber }: { item: any; autoNumber: string }) => {
                  const visible = isProductVisible(item);
                  const variantStats = getVariantStats(item);
                  const bestSeller = isProductBestSeller(item);
                  const bestSellerReason = getBestSellerReason(item);
                  const packagingLabel = getPackagingLabel(item);
                  const isDeleting = deletingId === String(item.id);
                  const rawCat = getNormalizedCategory(item);
                  const categoryLabel =
                    rawCat === "minuman"
                      ? "Minuman"
                      : rawCat === "makanan"
                      ? "Makanan"
                      : item.category || item.kategori || "Tanpa Kategori";
                  const matchedVars = getMatchingVariants(
                    item,
                    normalizedSearchTarget
                  );

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 sm:p-4 space-y-3 transition-colors ${
                        visible ? "bg-[#FAF7F2]/60" : "bg-rose-50/45"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-16 sm:w-20 sm:h-16 rounded-xl overflow-hidden bg-[#F3ECE0] border border-[#E6D7BE] shrink-0 relative">
                          <ProductThumb
                            item={item}
                            className={`w-full h-full object-cover ${
                              visible ? "" : "opacity-60 grayscale-35"
                            }`}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold text-[#4A0810]">
                              No. {autoNumber}
                            </span>
                            {visible ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-[#15803D]">
                                <FontAwesomeIcon
                                  icon={faEye}
                                  className="w-2.5 h-2.5 shrink-0"
                                />
                                <span>Tampil</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-[10px] font-bold text-rose-800">
                                <FontAwesomeIcon
                                  icon={faEyeSlash}
                                  className="w-2.5 h-2.5 shrink-0"
                                />
                                <span>Disembunyikan</span>
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-[#F3ECE0] border border-[#E6D7BE] text-[10px] font-bold text-[#4A0810]">
                              {categoryLabel}
                            </span>
                            {packagingLabel && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E6D7BE] text-[10px] font-medium text-[#6E5E53] truncate max-w-32 sm:max-w-44">
                                {packagingLabel}
                              </span>
                            )}
                            {item.is_popular && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3ECE0] border border-[#B45309]/40 text-[10px] font-semibold text-[#4A0810]">
                                <FontAwesomeIcon
                                  icon={faStar}
                                  className="w-2.5 h-2.5 text-[#B45309] shrink-0"
                                />
                                <span>Unggulan</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-bold text-[#4A0810] wrap-break-word">
                            {item.name}
                          </h3>

                          {matchedVars.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {matchedVars.map((mv: any) => (
                                <button
                                  key={mv.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenEditVariant(item, mv);
                                  }}
                                  title={`Edit varian ${mv.name}`}
                                  className="inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[10px] font-bold text-[#8C5613] cursor-pointer transition text-left"
                                >
                                  <VariantThumb
                                    variant={mv}
                                    fallbackItem={item}
                                    className="w-7 h-7 rounded-md object-cover border border-amber-200 shrink-0"
                                  />
                                  <span className="leading-tight underline decoration-amber-400/80 underline-offset-2">
                                    {mv.name}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                          <p className="text-xs font-bold text-[#B45309]">
                            {item.price !== null && item.price !== undefined
                              ? `Rp ${Number(item.price).toLocaleString("id-ID")}`
                              : "Cek Varian"}
                          </p>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E5E53]">
                            <span>
                              {variantStats.total} Varian • Stok {item.stock ?? 0}{" "}
                              pcs
                            </span>
                            {variantStats.hidden > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-[#8C5613]">
                                <FontAwesomeIcon
                                  icon={faEyeSlash}
                                  className="w-2.5 h-2.5 shrink-0"
                                />
                                <span>
                                  {variantStats.hidden} Varian Sembunyi
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {bestSeller && (
                        <div className="bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl p-2.5 space-y-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B45309]">
                            <FontAwesomeIcon
                              icon={faAward}
                              className="w-3 h-3 shrink-0"
                            />
                            <span>Best Seller</span>
                          </span>
                          {bestSellerReason && (
                            <p className="text-xs text-[#6E5E53] line-clamp-2 wrap-break-word">
                              {bestSellerReason}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 xs:grid-cols-3 sm:grid-cols-3 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleToggleVisibility(item)}
                          className={`min-h-11 px-2.5 py-2 border rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                            visible
                              ? "bg-[#FFFFFF] hover:bg-amber-50 text-[#6E5E53] border-[#E6D7BE]"
                              : "bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border-emerald-200"
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={visible ? faEyeSlash : faEye}
                            className="w-3.5 h-3.5 shrink-0"
                          />
                          <span>{visible ? "Sembunyi" : "Tampil"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="min-h-11 px-2.5 py-2 bg-[#FFFFFF] hover:bg-[#F3ECE0] text-[#4A0810] border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                        >
                          <FontAwesomeIcon
                            icon={faPenToSquare}
                            className="w-3.5 h-3.5 text-[#B45309] shrink-0"
                          />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleDelete(item, autoNumber)}
                          className="min-h-11 px-2.5 py-2 bg-[#FFFFFF] hover:bg-rose-50 text-rose-700 border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <FontAwesomeIcon
                            icon={faTrashCan}
                            className="w-3.5 h-3.5 shrink-0"
                          />
                          <span>{isDeleting ? "Menghapus..." : "Hapus"}</span>
                        </button>
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Tampilan Tabel untuk Layar Menengah & Lebar (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6D7BE] text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E5E53] bg-[#F3ECE0]/70">
                    <th className="p-4">No.</th>
                    <th className="p-4">Produk &amp; Kemasan</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Harga Referensi</th>
                    <th className="p-4">Varian &amp; Stok</th>
                    <th className="p-4">Best Seller</th>
                    <th className="p-4 text-center">Unggulan</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D7BE]/70 text-xs sm:text-sm">
                  {currentProducts.map(
                    ({ item, autoNumber }: { item: any; autoNumber: string }) => {
                      const visible = isProductVisible(item);
                      const variantStats = getVariantStats(item);
                      const bestSeller = isProductBestSeller(item);
                      const bestSellerReason = getBestSellerReason(item);
                      const packagingLabel = getPackagingLabel(item);
                      const isDeleting = deletingId === String(item.id);
                      const rawCat = getNormalizedCategory(item);
                      const categoryLabel =
                        rawCat === "minuman"
                          ? "Minuman"
                          : rawCat === "makanan"
                          ? "Makanan"
                          : item.category || item.kategori || "Tanpa Kategori";
                      const matchedVars = getMatchingVariants(
                        item,
                        normalizedSearchTarget
                      );

                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${
                            visible
                              ? "hover:bg-[#FAF7F2]"
                              : "bg-rose-50/40 hover:bg-rose-50/70"
                          }`}
                        >
                          <td className="p-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-xs font-extrabold text-[#4A0810] inline-block">
                              {autoNumber}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-start gap-3 min-w-52 max-w-80">
                              <div className="w-14 h-12 rounded-xl overflow-hidden bg-[#F3ECE0] shrink-0 border border-[#E6D7BE]">
                                <ProductThumb
                                  item={item}
                                  className={`w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105 ${
                                    visible ? "" : "opacity-60 grayscale-35"
                                  }`}
                                />
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="font-bold text-[#4A0810] text-sm truncate">
                                  {item.name}
                                </div>
                                {packagingLabel && (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3ECE0] border border-[#E6D7BE] text-[10px] font-semibold text-[#4A0810] truncate max-w-44">
                                      {packagingLabel}
                                    </span>
                                  </div>
                                )}
                                {matchedVars.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {matchedVars.map((mv: any) => (
                                      <button
                                        key={mv.id}
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenEditVariant(item, mv);
                                        }}
                                        title={`Edit varian ${mv.name}`}
                                        className="inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[10px] font-bold text-[#8C5613] cursor-pointer transition text-left"
                                      >
                                        <VariantThumb
                                          variant={mv}
                                          fallbackItem={item}
                                          className="w-7 h-7 rounded-md object-cover border border-amber-200 shrink-0"
                                        />
                                        <span className="leading-tight underline decoration-amber-400/80 underline-offset-2">
                                          {mv.name}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            {visible ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#15803D] border border-emerald-200">
                                <FontAwesomeIcon
                                  icon={faEye}
                                  className="w-3 h-3 shrink-0"
                                />
                                <span>Tampil</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                <FontAwesomeIcon
                                  icon={faEyeSlash}
                                  className="w-3 h-3 shrink-0"
                                />
                                <span>Disembunyikan</span>
                              </span>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3ECE0] text-[#4A0810] border border-[#E6D7BE]">
                              {categoryLabel}
                            </span>
                          </td>
                          <td className="p-4 font-bold text-[#B45309] whitespace-nowrap">
                            {item.price !== null && item.price !== undefined
                              ? `Rp ${Number(item.price).toLocaleString("id-ID")}`
                              : "Cek Varian"}
                          </td>
                          <td className="p-4 whitespace-nowrap space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#231914] border border-[#E6D7BE] text-xs font-semibold">
                                {variantStats.total} Varian
                              </span>
                              {variantStats.hidden > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-[#8C5613]">
                                  <FontAwesomeIcon
                                    icon={faEyeSlash}
                                    className="w-2.5 h-2.5 shrink-0"
                                  />
                                  <span>{variantStats.hidden} Sembunyi</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#6E5E53]">
                              Stok: {item.stock ?? 0} pcs
                            </p>
                          </td>
                          <td className="p-4 min-w-40 max-w-56">
                            {bestSeller ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F3ECE0] text-[#B45309] border border-[#E6D7BE] rounded-full font-bold text-[11px] whitespace-nowrap">
                                  <FontAwesomeIcon
                                    icon={faAward}
                                    className="w-3 h-3 shrink-0"
                                  />
                                  <span>Best Seller</span>
                                </span>
                                {bestSellerReason && (
                                  <p className="text-xs text-[#6E5E53] line-clamp-2 leading-snug">
                                    {bestSellerReason}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="text-[#6E5E53]/50">-</span>
                            )}
                          </td>
                          <td className="p-4 text-center whitespace-nowrap">
                            {item.is_popular ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#F3ECE0] text-[#4A0810] border border-[#E6D7BE] rounded-full font-semibold text-xs">
                                <FontAwesomeIcon
                                  icon={faStar}
                                  className="w-3 h-3 text-[#B45309] shrink-0"
                                />
                                <span>Ya</span>
                              </span>
                            ) : (
                              <span className="text-[#6E5E53]/50">-</span>
                            )}
                          </td>
                          <td className="p-4 text-center whitespace-nowrap">
                            <div className="inline-flex items-center justify-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => void handleToggleVisibility(item)}
                                title={
                                  visible
                                    ? "Sembunyikan produk utama ini dari katalog"
                                    : "Tampilkan kembali produk utama ini di katalog"
                                }
                                className={`min-h-11 px-3 py-2 border rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                                  visible
                                    ? "bg-[#FFFFFF] hover:bg-amber-50 text-[#6E5E53] border-[#E6D7BE]"
                                    : "bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border-emerald-200"
                                }`}
                              >
                                <FontAwesomeIcon
                                  icon={visible ? faEyeSlash : faEye}
                                  className="w-3.5 h-3.5 shrink-0"
                                />
                                <span>
                                  {visible ? "Sembunyikan" : "Tampilkan"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(item)}
                                className="min-h-11 px-3 py-2 bg-[#F3ECE0] hover:bg-[#E6D7BE]/70 text-[#4A0810] border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <FontAwesomeIcon
                                  icon={faPenToSquare}
                                  className="w-3.5 h-3.5 text-[#B45309] shrink-0"
                                />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => void handleDelete(item, autoNumber)}
                                className="min-h-11 px-3 py-2 bg-[#FFFFFF] hover:bg-rose-50 text-rose-700 border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                              >
                                <FontAwesomeIcon
                                  icon={faTrashCan}
                                  className="w-3.5 h-3.5 shrink-0"
                                />
                                <span>
                                  {isDeleting ? "Menghapus..." : "Hapus"}
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="p-4 border-t border-[#E6D7BE] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAF7F2]">
                <span className="text-xs text-[#6E5E53]">
                  Halaman{" "}
                  <strong className="text-[#4A0810]">{currentPage}</strong> dari{" "}
                  <strong className="text-[#4A0810]">{totalPages}</strong>
                </span>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="min-h-11 px-3 py-1.5 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl text-xs font-semibold text-[#231914] disabled:opacity-40 hover:bg-[#F3ECE0] transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} className="w-3 h-3" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNumber) => (
                      <button
                        type="button"
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`min-w-11 min-h-11 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          currentPage === pageNumber
                            ? "bg-[#4A0810] text-white"
                            : "bg-[#FFFFFF] border border-[#E6D7BE] text-[#231914] hover:bg-[#F3ECE0]"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="min-h-11 px-3 py-1.5 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl text-xs font-semibold text-[#231914] disabled:opacity-40 hover:bg-[#F3ECE0] transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Next</span>
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className="w-3 h-3"
                    />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}