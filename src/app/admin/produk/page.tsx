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
  faSpinner,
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

export default function AdminProdukPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*, variants:variant_products(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat produk:", error.message);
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
  }, [searchQuery]);

  const handleOpenAddModal = () => {
    router.push("/admin/produk/tambah");
  };

  const handleOpenEditModal = (item: any) => {
    if (!item || !item.id) {
      alert("ID produk tidak valid atau tidak ditemukan!");
      return;
    }
    router.push(`/admin/produk/edit/${item.id}`);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      alert("ID produk tidak valid.");
      return;
    }
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      alert("Gagal menghapus produk: " + error.message);
    } else {
      setSuccessMsg(`Produk (${id}) berhasil dihapus.`);
      fetchProducts();
    }
  };

  const filteredProducts = products.filter((item: any) => {
    const q = searchQuery.toLowerCase();
    const reason = getBestSellerReason(item).toLowerCase();
    return (
      (item.name || "").toLowerCase().includes(q) ||
      (item.id && item.id.toLowerCase().includes(q)) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      reason.includes(q)
    );
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="p-4 sm:p-6 md:p-10 space-y-6 sm:space-y-8 bg-[#FAF8F5] min-h-screen text-[#231B16] font-sans antialiased">
      {/* Top Header Card */}
      <div className="bg-white border border-stone-200/90 p-5 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3b0912] hover:text-[#8C5613] transition mb-1"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5 shrink-0" />
            <span>Kembali ke Dashboard</span>
          </Link>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C5613]">
            Katalog &amp; Varian
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#3b0912]">
            Manajemen Produk &amp; Varian
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6B5A4E]">
            Kelola informasi lengkap produk utama UMKM Surya Snack, status Best Seller, dan varian rasanya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="bg-[#4A0810] hover:bg-[#36050B] text-amber-100 text-xs font-bold px-5 py-3.5 rounded-xl transition shadow-sm border border-amber-300/20 flex items-center justify-center gap-2 w-full sm:w-fit shrink-0 cursor-pointer uppercase tracking-[0.12em]"
        >
          <FontAwesomeIcon icon={faPlus} className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>Tambah Produk Baru</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-900 flex items-center gap-2.5 shadow-2xs">
          <FontAwesomeIcon icon={faCheckCircle} className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Tabel Daftar Produk */}
      <div className="bg-white border border-stone-200/90 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-sm font-bold text-[#3b0912] flex items-center gap-2 min-w-0">
            <FontAwesomeIcon icon={faBoxesStacked} className="w-4 h-4 text-[#8C5613] shrink-0" />
            <span className="truncate">Daftar Produk Aktif ({filteredProducts.length} total)</span>
          </h2>

          <div className="relative w-full sm:w-72 shrink-0">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400 pointer-events-none">
              <FontAwesomeIcon icon={faSearch} className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              id="searchQuery"
              name="search_query"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, ID, kategori, / best seller..."
              className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#6B5A4E] space-y-3">
            <FontAwesomeIcon icon={faSpinner} className="animate-spin w-6 h-6 text-[#8C5613] mx-auto" />
            <p className="text-xs sm:text-sm">Memuat data produk dari Supabase...</p>
          </div>
        ) : currentProducts.length === 0 ? (
          <div className="p-12 text-center text-[#6B5A4E] space-y-2">
            <p className="text-sm font-bold text-[#231B16]">
              Tidak ada produk yang cocok dengan pencarian.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] bg-[#FAF8F5]/80">
                    <th className="p-4">Nama Produk</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Harga Dasar</th>
                    <th className="p-4">Stok Utama</th>
                    <th className="p-4">Varian</th>
                    <th className="p-4">Best Seller</th>
                    <th className="p-4 text-center">Unggulan</th>
                    <th className="p-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs sm:text-sm">
                  {currentProducts.map((item: any) => {
                    const displayImg =
                      item.image_url ||
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
                    const variantCount = Array.isArray(item.variants) ? item.variants.length : 0;
                    const bestSeller = isProductBestSeller(item);
                    const bestSellerReason = getBestSellerReason(item);

                    return (
                      <tr key={item.id} className="hover:bg-[#FAF8F5]/60 transition">
                        <td className="p-4">
                          <div className="flex items-center gap-3 min-w-50">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                              <img
                                src={displayImg}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500";
                                }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[#3b0912] text-sm truncate">
                                {item.name}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5 min-w-0">
                                <span className="text-[11px] font-semibold bg-amber-50/90 text-[#3b0912] px-2 py-0.5 rounded-md border border-amber-200/80 shrink-0">
                                  ID: {item.id}
                                </span>
                                <span className="text-xs text-[#6B5A4E] truncate">
                                  {item.weight || "-"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              item.category === "Minuman"
                                ? "bg-sky-50 text-sky-800 border border-sky-200/70"
                                : "bg-amber-50 text-[#3b0912] border border-amber-200/70"
                            }`}
                          >
                            {item.category || "Makanan"}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-[#3b0912] whitespace-nowrap">
                          {item.price !== null && item.price !== undefined
                            ? `Rp ${Number(item.price).toLocaleString("id-ID")}`
                            : "Cek Varian"}
                        </td>
                        <td className="p-4 font-semibold text-[#231B16] whitespace-nowrap">
                          {item.stock ?? 0} pcs
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="bg-[#FAF8F5] text-[#231B16] border border-stone-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold">
                            {variantCount} Varian
                          </span>
                        </td>
                        <td className="p-4 min-w-44 max-w-60">
                          {bestSeller ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100/80 text-[#8C5613] border border-amber-300/80 rounded-full font-bold text-[11px] whitespace-nowrap">
                                <FontAwesomeIcon icon={faAward} className="w-3 h-3 shrink-0" />
                                <span>Best Seller</span>
                              </span>
                              {bestSellerReason && (
                                <p className="text-xs text-[#6B5A4E] line-clamp-2 leading-snug">
                                  {bestSellerReason}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-stone-300">-</span>
                          )}
                        </td>
                        <td className="p-4 text-center whitespace-nowrap">
                          {item.is_popular ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-full font-semibold text-xs">
                              <FontAwesomeIcon icon={faStar} className="w-3 h-3 text-emerald-600" />
                              <span>Ya</span>
                            </span>
                          ) : (
                            <span className="text-stone-300">-</span>
                          )}
                        </td>
                        <td className="p-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(item)}
                              className="px-3 py-1.5 bg-amber-50/80 hover:bg-amber-100 text-[#8C5613] border border-amber-200 rounded-xl transition text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl transition text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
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
              <div className="p-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAF8F5]/60">
                <span className="text-xs text-[#6B5A4E]">
                  Menampilkan halaman{" "}
                  <strong className="text-[#3b0912]">{currentPage}</strong> dari{" "}
                  <strong className="text-[#3b0912]">{totalPages}</strong>
                </span>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-[#231B16] disabled:opacity-40 hover:bg-stone-50 transition cursor-pointer inline-flex items-center gap-1"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} className="w-3 h-3" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                        currentPage === pageNumber
                          ? "bg-[#4A0810] text-amber-100 shadow-2xs"
                          : "bg-white border border-stone-200 text-[#231B16] hover:bg-stone-50"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-[#231B16] disabled:opacity-40 hover:bg-stone-50 transition cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Next</span>
                    <FontAwesomeIcon icon={faChevronRight} className="w-3 h-3" />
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