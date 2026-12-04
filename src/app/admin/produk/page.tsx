// src/app/admin/produk/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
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
} from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@/types";

type CategoryFilter = "Semua" | "Makanan" | "Minuman";

const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F3ECE0"/>
      <text x="200" y="145" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#4A0810">SURYA SNACK</text>
      <text x="200" y="170" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#8C5613">Gambar Belum Tersedia</text>
    </svg>`
  );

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

function getRawProductImage(item: any): string {
  if (!item || typeof item !== "object") return "";
  const firstVariantImg =
    Array.isArray(item.variants) && item.variants.length > 0
      ? item.variants[0]?.image_url || item.variants[0]?.image || ""
      : "";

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
  const raw = getRawProductImage(item);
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
  const pkg = item?.packaging || item?.kemasan || "";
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

export default function AdminProdukPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*, variants:variant_products(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat katalog produk:", error.message);
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter]);

  // Cegah perubahan nilai numerik saat halaman di-scroll di input angka manapun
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

  const handleOpenAddModal = () => {
    router.push("/admin/produk/tambah");
  };

  const handleOpenEditModal = (item: any) => {
    if (!item || !item.id) {
      alert("ID produk tidak valid atau tidak ditemukan.");
      return;
    }
    router.push(`/admin/produk/edit/${item.id}`);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      alert("ID produk tidak valid.");
      return;
    }
    if (
      !confirm(
        "Apakah Anda yakin ingin menghapus produk ini dari katalog Surya Snack?"
      )
    ) {
      return;
    }

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      alert("Maaf, produk belum berhasil dihapus: " + error.message);
    } else {
      setSuccessMsg(`Produk (${id}) telah dihapus dari katalog etalase.`);
      setTimeout(() => setSuccessMsg(""), 3500);
      fetchProducts();
    }
  };

  const categoryFilteredProducts = products.filter((item: any) =>
    matchesCategoryFilter(item, categoryFilter)
  );

  const filteredProducts = (() => {
    const rawTrimmed = searchQuery.trim();
    if (!rawTrimmed) {
      return categoryFilteredProducts;
    }

    const idPrefixMatch = rawTrimmed.match(/^id\s*[:#-]?\s*(.*)$/i);
    const targetQuery = (idPrefixMatch ? idPrefixMatch[1] : rawTrimmed)
      .trim()
      .toLowerCase();

    if (!targetQuery) {
      return categoryFilteredProducts;
    }

    const getItemId = (item: any) =>
      item?.id !== undefined && item?.id !== null
        ? String(item.id).trim().toLowerCase()
        : "";

    const exactIdMatches = categoryFilteredProducts.filter(
      (item: any) => getItemId(item) === targetQuery
    );
    if (exactIdMatches.length > 0) {
      return exactIdMatches;
    }

    const partialIdMatches = categoryFilteredProducts.filter((item: any) =>
      getItemId(item).includes(targetQuery)
    );
    if (partialIdMatches.length > 0) {
      return partialIdMatches;
    }

    if (idPrefixMatch) {
      return [];
    }

    return categoryFilteredProducts.filter((item: any) => {
      const reason = getBestSellerReason(item).toLowerCase();
      const packaging = getPackagingLabel(item).toLowerCase();
      const catLabel = getNormalizedCategory(item);
      const nameLabel = String(item?.name ?? "").toLowerCase();

      return (
        nameLabel.includes(targetQuery) ||
        catLabel.includes(targetQuery) ||
        packaging.includes(targetQuery) ||
        reason.includes(targetQuery)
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
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-290 mx-auto space-y-6 bg-[#FAF7F2] min-h-full text-[#231914] font-['Plus_Jakarta_Sans',sans-serif] transition-all duration-500 ease-out">
      {/* ================= KOP KATALOG EDITORIAL ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-5 sm:p-7 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
          <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
            Katalog &amp; Kemasan • Surya Snack Banyuwangi
          </span>
          <h1 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-4xl font-bold tracking-[-0.02em] text-[#4A0810] leading-tight">
            Manajemen Katalog Produk
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6E5E53] leading-relaxed max-w-2xl">
            Atur koleksi makanan dan minuman khas Banyuwangi, detail kemasan
            (seperti Mika pada Bagiak 500g dan aneka kripik), harga referensi,
            serta sajian unggulan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all duration-300 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] flex items-center justify-center gap-2 w-full sm:w-fit shrink-0 cursor-pointer"
        >
          <FontAwesomeIcon
            icon={faPlus}
            className="w-3.5 h-3.5 text-amber-200 shrink-0"
          />
          <span>Tambah Produk</span>
        </button>
      </div>

      {successMsg && (
        <div className="bg-[#FFFFFF] border border-[#B45309] text-[#231914] px-4 py-3 rounded-xl shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] text-xs font-semibold flex items-center gap-2.5">
          <FontAwesomeIcon
            icon={faCheckCircle}
            className="w-4 h-4 text-[#15803D] shrink-0"
          />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ================= PANEL PENCARIAN, FILTER & DAFTAR PRODUK ================= */}
      <div className="bg-[#FFFFFF] border border-[#E6D7BE] rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E6D7BE] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-base sm:text-lg font-bold text-[#4A0810] flex items-center gap-2 min-w-0">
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
                placeholder="Cari ID produk, nama, kemasan, atau kripik..."
                className="w-full min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["Semua", "Makanan", "Minuman"] as CategoryFilter[]).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-11 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 cursor-pointer border ${
                    active
                      ? "bg-[#4A0810] text-white border-[#4A0810]"
                      : "bg-[#F3ECE0] text-[#4A0810] border-[#E6D7BE] hover:bg-[#E6D7BE]/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 rounded-[20px] bg-[#F3ECE0] border border-[#E6D7BE]"
              />
            ))}
          </div>
        ) : currentProducts.length === 0 ? (
          <div className="p-10 text-center text-[#6E5E53] space-y-2">
            <p className="text-sm font-bold text-[#4A0810]">
              Belum ada produk yang sesuai dengan ID, filter, atau pencarian.
            </p>
            <p className="text-xs text-[#6E5E53]">
              Periksa kembali ID yang diketik atau ganti tab kategori.
            </p>
          </div>
        ) : (
          <>
            {/* Tampilan Kartu Responsif untuk HP & Tablet Kecil (< 768px) */}
            <div className="md:hidden divide-y divide-[#E6D7BE]">
              {currentProducts.map((item: any) => {
                const variantCount = Array.isArray(item.variants)
                  ? item.variants.length
                  : 0;
                const bestSeller = isProductBestSeller(item);
                const bestSellerReason = getBestSellerReason(item);
                const packagingLabel = getPackagingLabel(item);
                const rawCat = getNormalizedCategory(item);
                const categoryLabel =
                  rawCat === "minuman"
                    ? "Minuman"
                    : rawCat === "makanan"
                    ? "Makanan"
                    : item.category || item.kategori || "Tanpa Kategori";

                return (
                  <div key={item.id} className="p-4 bg-[#FAF7F2]/60 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-20 aspect-4/3 rounded-xl overflow-hidden bg-[#F3ECE0] border border-[#E6D7BE] shrink-0">
                        <ProductThumb
                          item={item}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F3ECE0] border border-[#E6D7BE] text-[10px] font-bold text-[#4A0810]">
                            {categoryLabel}
                          </span>
                          {packagingLabel && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E6D7BE] text-[10px] font-medium text-[#6E5E53] truncate max-w-36">
                              {packagingLabel}
                            </span>
                          )}
                          {item.is_popular && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3ECE0] border border-[#B45309]/40 text-[10px] font-semibold text-[#4A0810]">
                              <FontAwesomeIcon
                                icon={faStar}
                                className="w-2.5 h-2.5 text-[#B45309]"
                              />
                              <span>Unggulan</span>
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-bold text-[#4A0810] truncate">
                          {item.name}
                        </h3>

                        <p className="text-[11px] font-semibold text-[#6E5E53] truncate">
                          ID: {item.id}
                        </p>

                        <p className="text-xs font-bold text-[#B45309]">
                          {item.price !== null && item.price !== undefined
                            ? `Rp ${Number(item.price).toLocaleString("id-ID")}`
                            : "Cek Varian"}
                        </p>

                        <p className="text-[11px] text-[#6E5E53]">
                          {variantCount} Varian • Stok {item.stock ?? 0} pcs
                        </p>
                      </div>
                    </div>

                    {bestSeller && (
                      <div className="bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl p-2.5 space-y-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B45309]">
                          <FontAwesomeIcon icon={faAward} className="w-3 h-3" />
                          <span>Best Seller</span>
                        </span>
                        {bestSellerReason && (
                          <p className="text-xs text-[#6E5E53] line-clamp-2">
                            {bestSellerReason}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(item)}
                        className="flex-1 min-h-11 px-3 py-2 bg-[#FFFFFF] hover:bg-[#F3ECE0] text-[#4A0810] border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <FontAwesomeIcon
                          icon={faPenToSquare}
                          className="w-3.5 h-3.5 text-[#B45309]"
                        />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="flex-1 min-h-11 px-3 py-2 bg-[#FFFFFF] hover:bg-rose-50 text-rose-700 border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <FontAwesomeIcon
                          icon={faTrashCan}
                          className="w-3.5 h-3.5"
                        />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tampilan Tabel untuk Layar Menengah & Lebar (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6D7BE] text-[11px] font-bold uppercase tracking-[0.14em] text-[#6E5E53] bg-[#F3ECE0]/70">
                    <th className="p-4">Produk &amp; Kemasan</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Harga Referensi</th>
                    <th className="p-4">Varian &amp; Stok</th>
                    <th className="p-4">Best Seller</th>
                    <th className="p-4 text-center">Unggulan</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6D7BE]/70 text-xs sm:text-sm">
                  {currentProducts.map((item: any) => {
                    const variantCount = Array.isArray(item.variants)
                      ? item.variants.length
                      : 0;
                    const bestSeller = isProductBestSeller(item);
                    const bestSellerReason = getBestSellerReason(item);
                    const packagingLabel = getPackagingLabel(item);
                    const rawCat = getNormalizedCategory(item);
                    const categoryLabel =
                      rawCat === "minuman"
                        ? "Minuman"
                        : rawCat === "makanan"
                        ? "Makanan"
                        : item.category || item.kategori || "Tanpa Kategori";

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAF7F2] transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3.5 min-w-56">
                            <div className="w-16 aspect-4/3 rounded-xl overflow-hidden bg-[#F3ECE0] shrink-0 border border-[#E6D7BE]">
                              <ProductThumb
                                item={item}
                                className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="font-bold text-[#4A0810] text-sm truncate">
                                {item.name}
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {packagingLabel && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3ECE0] border border-[#E6D7BE] text-[10px] font-semibold text-[#4A0810]">
                                    {packagingLabel}
                                  </span>
                                )}
                                <span className="text-[11px] font-semibold text-[#6E5E53] truncate">
                                  ID: {item.id}
                                </span>
                              </div>
                            </div>
                          </div>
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
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#231914] border border-[#E6D7BE] text-xs font-semibold">
                            {variantCount} Varian
                          </span>
                          <p className="text-[11px] text-[#6E5E53]">
                            Stok: {item.stock ?? 0} pcs
                          </p>
                        </td>
                        <td className="p-4 min-w-44 max-w-60">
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
                                className="w-3 h-3 text-[#B45309]"
                              />
                              <span>Ya</span>
                            </span>
                          ) : (
                            <span className="text-[#6E5E53]/50">-</span>
                          )}
                        </td>
                        <td className="p-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(item)}
                              className="min-h-11 px-3.5 py-2 bg-[#F3ECE0] hover:bg-[#E6D7BE]/70 text-[#4A0810] border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <FontAwesomeIcon
                                icon={faPenToSquare}
                                className="w-3.5 h-3.5 text-[#B45309]"
                              />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="min-h-11 px-3.5 py-2 bg-[#FFFFFF] hover:bg-rose-50 text-rose-700 border border-[#E6D7BE] rounded-xl transition-colors text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <FontAwesomeIcon
                                icon={faTrashCan}
                                className="w-3.5 h-3.5"
                              />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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