// src/app/admin/produk/edit/[id]/page.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrashCan,
  faCloudArrowUp,
  faSpinner,
  faCheckCircle,
  faArrowLeft,
  faLayerGroup,
  faPlus,
  faFloppyDisk,
  faBoxesStacked,
  faAward,
} from "@fortawesome/free-solid-svg-icons";

interface ProductVariant {
  name: string;
  price: string;
  stock: string;
  weight: string;
  origin: string;
  image_url: string;
  imageFile?: File | null;
  description?: string;
  ingredients?: string;
  key_features?: string;
  packaging_standard?: string;
  is_popular?: boolean;
}

const REQUEST_TIMEOUT_MS = 12000;

async function compressImageBeforeUpload(file: File): Promise<File> {
  if (
    typeof window === "undefined" ||
    !file?.type?.startsWith("image/") ||
    file.type === "image/gif" ||
    file.size <= 350 * 1024
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDimension = 1280;
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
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
            new File([blob], `${baseName}.jpg`, {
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

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } catch (err: any) {
    if (err?.name === "AbortError") {
      throw new Error("Proses terlalu lama (timeout). Periksa koneksi lalu coba lagi.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default function EditProdukPage() {
  const router = useRouter();
  const params = useParams();
  const id = decodeURIComponent((params?.id as string) || "");

  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Form State Utama Produk
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Makanan");
  const [weight, setWeight] = useState("250 gram");
  const [origin, setOrigin] = useState("Banyuwangi");
  const [stock, setStock] = useState("50");
  const [badge, setBadge] = useState("Best Seller");
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [bestSellerReason, setBestSellerReason] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [packagingStandard, setPackagingStandard] = useState(
    "Mika Plastik Transparan Eksklusif"
  );
  const [keyFeatures, setKeyFeatures] = useState("");
  const [isPopular, setIsPopular] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (id) fetchProductDetail(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProductDetail = async (productId: string) => {
    setLoadingData(true);
    const { data, error } = await supabase
      .from("products")
      .select("*, variants:variant_products(*)")
      .eq("id", productId)
      .single();

    if (error) {
      alert("Gagal memuat detail produk: " + error.message);
      router.push("/admin/produk");
    } else if (data) {
      setName(data.name || "");
      setPrice(data.price !== null && data.price !== undefined ? String(data.price) : "");
      setCategory(data.category?.trim() === "Minuman" ? "Minuman" : "Makanan");
      setWeight(data.weight || "250 gram");
      setOrigin(data.origin || "Banyuwangi");
      setStock(data.stock !== null && data.stock !== undefined ? String(data.stock) : "50");

      const currentBadge = data.badge || "";
      setBadge(currentBadge || "Best Seller");

      const detectedBestSeller =
        Boolean(data.is_best_seller) ||
        Boolean(data.isBestSeller) ||
        currentBadge.trim().toLowerCase() === "best seller";
      setIsBestSeller(detectedBestSeller);

      setBestSellerReason(
        data.best_seller_reason ||
          data.bestSellerReason ||
          data.best_seller_note ||
          ""
      );

      setDescription(data.description || data.long_description || "");
      setIngredients(data.ingredients || "");
      setPackagingStandard(
        data.packaging_standard || "Mika Plastik Transparan Eksklusif"
      );

      let formattedFeatures = data.key_features;
      if (Array.isArray(formattedFeatures)) {
        formattedFeatures = formattedFeatures.join("\n");
      }
      setKeyFeatures(formattedFeatures || "");

      setIsPopular(data.is_popular || false);
      const activeImg = data.image_url || null;
      setImagePreview(activeImg);
      setExistingImageUrl(activeImg);

      if (Array.isArray(data.variants)) {
        setVariants(
          data.variants.map((v: any) => ({
            name: v.name || "",
            price: v.price ? String(v.price) : "",
            stock: v.stock !== null && v.stock !== undefined ? String(v.stock) : "0",
            weight: v.weight || "250 gram",
            origin: v.origin || "Banyuwangi",
            image_url: v.image_url || "",
            imageFile: null,
            description: v.description || "",
            ingredients: v.ingredients || "",
            key_features: v.key_features || "",
            packaging_standard: v.packaging_standard || "",
            is_popular: v.is_popular || false,
          }))
        );
      }
    }
    setLoadingData(false);
  };

  const handleBestSellerToggle = (checked: boolean) => {
    setIsBestSeller(checked);
    if (checked && !badge) {
      setBadge("Best Seller");
    } else if (!checked && badge === "Best Seller") {
      setBadge("");
    }
  };

  const handleBadgeChange = (nextBadge: string) => {
    setBadge(nextBadge);
    if (nextBadge === "Best Seller") {
      setIsBestSeller(true);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const rawFile = e.target.files[0];
      const compressed = await compressImageBeforeUpload(rawFile);
      const nextPreview = URL.createObjectURL(compressed);
      previewUrlsRef.current.push(nextPreview);

      setImageFile(compressed);
      setImagePreview(nextPreview);
    }
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        name: "",
        price: "",
        stock: "10",
        weight: "250 gram",
        origin: "Banyuwangi",
        image_url: "",
        imageFile: null,
        description: "",
        ingredients: "",
        key_features: "",
        packaging_standard: "",
        is_popular: false,
      },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantChange = (
    index: number,
    field: keyof ProductVariant,
    value: any
  ) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleVariantImageChange = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      const rawFile = e.target.files[0];
      const compressed = await compressImageBeforeUpload(rawFile);
      const previewUrl = URL.createObjectURL(compressed);
      previewUrlsRef.current.push(previewUrl);

      const updated = [...variants];
      updated[index] = { ...updated[index], imageFile: compressed, image_url: previewUrl };
      setVariants(updated);
    }
  };

  // Fungsi Upload gambar ke Google Drive melalui API Route dengan timeout
  const uploadToGoogleDrive = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetchWithTimeout("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(
        data.error || data.message || "Gagal mengunggah gambar ke Google Drive"
      );
    }
    return data.imageUrl;
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const finalImageUrl = imageFile
        ? await uploadToGoogleDrive(imageFile)
        : existingImageUrl || "";

      const processedVariants = await Promise.all(
        variants.map(async (v) => {
          let variantImgUrl = v.image_url;
          if (v.imageFile) {
            variantImgUrl = await uploadToGoogleDrive(v.imageFile);
          } else if (variantImgUrl?.startsWith("blob:")) {
            variantImgUrl = "";
          }
          return {
            name: v.name,
            price: v.price ? parseFloat(v.price) : 0,
            stock: parseInt(v.stock, 10) || 0,
            weight: v.weight || "250 gram",
            origin: v.origin || "Banyuwangi",
            image_url: variantImgUrl || "",
            description: v.description || "",
            ingredients: v.ingredients || "",
            key_features: v.key_features || "",
            packaging_standard: v.packaging_standard || "",
            is_popular: v.is_popular || false,
          };
        })
      );

      const finalBadge = isBestSeller && !badge ? "Best Seller" : badge;
      const trimmedReason = bestSellerReason.trim();

      const formData = new FormData();
      formData.append("id", id);
      formData.append("name", name);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("weight", weight);
      formData.append("origin", origin);
      formData.append("stock", stock);
      formData.append("badge", finalBadge);
      formData.append("is_best_seller", String(isBestSeller));
      formData.append("isBestSeller", String(isBestSeller));
      formData.append("best_seller_reason", trimmedReason);
      formData.append("bestSellerReason", trimmedReason);
      formData.append("description", description);
      formData.append("ingredients", ingredients);
      formData.append("packaging_standard", packagingStandard);
      formData.append("key_features", keyFeatures);
      formData.append("is_popular", String(isPopular));
      formData.append("image_url", finalImageUrl);
      formData.append("variants", JSON.stringify(processedVariants));

      const res = await fetchWithTimeout("/api/products", {
        method: "PUT",
        body: formData,
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Gagal memperbarui produk.");
      }

      setSuccessMsg("Produk berhasil diperbarui!");
      setTimeout(() => router.push("/admin/produk"), 900);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <div className="p-16 text-center text-[#6B5A4E] space-y-3 font-sans bg-[#FAF8F5] min-h-screen">
        <FontAwesomeIcon
          icon={faSpinner}
          className="animate-spin w-6 h-6 text-[#8C5613] mx-auto"
        />
        <p className="text-xs sm:text-sm">Memuat data produk...</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-4xl mx-auto space-y-6 sm:space-y-8 bg-[#FAF8F5] min-h-screen text-[#231B16] font-sans antialiased">
      <div className="bg-white border border-stone-200/90 p-5 sm:p-7 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/produk"
            className="text-xs font-semibold text-[#3b0912] hover:text-[#8C5613] transition inline-flex items-center gap-1.5 mb-1.5"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5 shrink-0" />
            <span>Kembali ke Manajemen Produk</span>
          </Link>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C5613]">
            Katalog Produk
          </span>
          <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#3b0912]">
              Edit Produk
            </h1>
            <span className="text-xs font-semibold bg-amber-50 text-[#3b0912] px-2.5 py-1 rounded-lg border border-amber-200/80">
              ID: {id}
            </span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-900 flex items-center gap-2.5">
          <FontAwesomeIcon icon={faCheckCircle} className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleUpdateProduct}
        className="bg-white border border-stone-200/90 p-5 sm:p-7 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6"
      >
        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Nama Produk
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Harga Dasar (Rp)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] font-semibold focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            >
              <option value="Makanan">Makanan</option>
              <option value="Minuman">Minuman</option>
            </select>
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Label / Badge Katalog
            </label>
            <select
              value={badge}
              onChange={(e) => handleBadgeChange(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] font-semibold focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            >
              <option value="">Tanpa Label</option>
              <option value="Best Seller">Best Seller</option>
              <option value="Favorit">Favorit</option>
              <option value="Produk Baru">Produk Baru</option>
            </select>
          </div>
        </div>

        {/* Bagian Best Seller & Alasan Best Seller */}
        <div className="space-y-3 bg-amber-50/45 p-4 sm:p-5 rounded-2xl border border-amber-200/80">
          <div className="flex items-start sm:items-center gap-3">
            <input
              type="checkbox"
              id="isBestSellerEdit"
              checked={isBestSeller}
              onChange={(e) => handleBestSellerToggle(e.target.checked)}
              className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0 mt-0.5 sm:mt-0"
            />
            <label
              htmlFor="isBestSellerEdit"
              className="text-xs sm:text-sm font-bold text-[#3b0912] cursor-pointer flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faAward} className="w-4 h-4 text-[#8C5613] shrink-0" />
              <span>Tandai Produk Ini sebagai Best Seller</span>
            </label>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="bestSellerReasonEdit"
              className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
            >
              Alasan Best Seller (Kenapa Produk Ini Best Seller?)
            </label>
            <textarea
              id="bestSellerReasonEdit"
              rows={2}
              value={bestSellerReason}
              onChange={(e) => setBestSellerReason(e.target.value)}
              placeholder="Contoh: Paling sering dipesan pelanggan, tekstur renyah tahan lama, dan cocok untuk oleh-oleh khas Banyuwangi..."
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Berat Produk
            </label>
            <input
              type="text"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Asal Produk
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912] mb-1.5">
            <FontAwesomeIcon icon={faBoxesStacked} className="w-3.5 h-3.5 text-[#8C5613] shrink-0" />
            <span>Stok Utama Produk</span>
          </label>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full min-w-0 bg-amber-50/70 border border-amber-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#3b0912] font-bold focus:outline-none focus:border-[#4A0810] transition"
          />
        </div>

        <div className="space-y-4 bg-[#FAF8F5]/80 p-4 sm:p-5 rounded-2xl border border-stone-200/90">
          <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            Informasi &amp; Deskripsi Produk Utama
          </h4>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Deskripsi Produk
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Keunggulan Utama
            </label>
            <textarea
              rows={3}
              value={keyFeatures}
              onChange={(e) => setKeyFeatures(e.target.value)}
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                Komposisi / Bahan Utama
              </label>
              <textarea
                rows={2}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                Standar Kemasan
              </label>
              <input
                type="text"
                value={packagingStandard}
                onChange={(e) => setPackagingStandard(e.target.value)}
                className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition"
              />
            </div>
          </div>
        </div>

        {/* Varian Produk Lengkap dengan Deskripsi, Komposisi, & Keunggulan */}
        <div className="border border-amber-900/15 bg-amber-50/35 p-4 sm:p-5 rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-[0.12em] text-[#3b0912] flex items-center gap-2">
              <FontAwesomeIcon icon={faLayerGroup} className="w-4 h-4 text-[#8C5613] shrink-0" />
              <span>Varian Produk &amp; Keterangan Khusus</span>
            </label>
            <button
              type="button"
              onClick={handleAddVariant}
              className="bg-[#4A0810] hover:bg-[#36050B] text-amber-100 text-[11px] font-bold px-3.5 py-2 rounded-xl uppercase tracking-widest flex items-center gap-1.5 cursor-pointer transition shrink-0"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3 text-amber-300" />
              <span>Tambah Varian</span>
            </button>
          </div>

          {variants.length === 0 ? (
            <p className="text-xs text-[#6B5A4E] italic">Belum ada varian ditambahkan.</p>
          ) : (
            <div className="space-y-4">
              {variants.map((variant, index) => (
                <div
                  key={index}
                  className="bg-white border border-stone-200 p-4 rounded-xl space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E]">
                      Varian #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="text-rose-600 hover:text-rose-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
                      <span>Hapus Varian</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Nama Varian (Cth: Rasa Keju)"
                      value={variant.name}
                      onChange={(e) => handleVariantChange(index, "name", e.target.value)}
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="number"
                      placeholder="Harga Varian (Rp)"
                      value={variant.price}
                      onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Stok Varian"
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#3b0912] font-bold focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Berat Varian (Cth: 250 gram)"
                      value={variant.weight}
                      onChange={(e) => handleVariantChange(index, "weight", e.target.value)}
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="text"
                      placeholder="Asal Varian (Cth: Banyuwangi)"
                      value={variant.origin}
                      onChange={(e) => handleVariantChange(index, "origin", e.target.value)}
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      placeholder="Deskripsi khusus varian ini..."
                      value={variant.description || ""}
                      onChange={(e) =>
                        handleVariantChange(index, "description", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] resize-y"
                    />
                    <textarea
                      rows={2}
                      placeholder="Komposisi khusus varian ini..."
                      value={variant.ingredients || ""}
                      onChange={(e) =>
                        handleVariantChange(index, "ingredients", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] resize-y"
                    />
                  </div>

                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      placeholder="Keunggulan varian ini..."
                      value={variant.key_features || ""}
                      onChange={(e) =>
                        handleVariantChange(index, "key_features", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] resize-y"
                    />
                    <input
                      type="text"
                      placeholder="Standar kemasan khusus varian ini..."
                      value={variant.packaging_standard || ""}
                      onChange={(e) =>
                        handleVariantChange(index, "packaging_standard", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="cursor-pointer bg-[#FAF8F5] border border-dashed border-stone-300 hover:border-[#4A0810] px-3.5 py-2 rounded-lg text-xs text-[#231B16] font-semibold inline-flex items-center gap-2 transition">
                      <FontAwesomeIcon
                        icon={faCloudArrowUp}
                        className="w-4 h-4 text-[#8C5613] shrink-0"
                      />
                      <span>
                        {variant.image_url ? "Ganti Gambar Varian" : "Upload Gambar Varian"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleVariantImageChange(index, e)}
                        className="hidden"
                      />
                    </label>
                    {variant.image_url && (
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-stone-200 shrink-0">
                        <img
                          src={variant.image_url}
                          alt="Variant preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 p-3.5 bg-amber-50/60 border border-amber-900/10 rounded-xl">
          <input
            type="checkbox"
            id="isPopularEdit"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
            className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0"
          />
          <label
            htmlFor="isPopularEdit"
            className="text-xs sm:text-sm font-semibold text-[#3b0912] cursor-pointer"
          >
            Jadikan Produk Utama Unggulan (Tampil di Halaman Utama)
          </label>
        </div>

        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Ganti Gambar Utama Produk (Opsional)
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <label className="w-full flex-1 cursor-pointer bg-[#FAF8F5] border-2 border-dashed border-stone-300 hover:border-[#4A0810] rounded-xl p-5 text-center transition">
              <FontAwesomeIcon
                icon={faCloudArrowUp}
                className="w-5 h-5 text-[#8C5613] mx-auto mb-1.5"
              />
              <span className="block text-xs sm:text-sm text-[#231B16] font-semibold">
                Pilih file gambar baru
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-20 h-20 rounded-xl object-cover border border-stone-200 shrink-0"
              />
            )}
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          <Link
            href="/admin/produk"
            className="flex-1 text-center bg-stone-100 hover:bg-stone-200/80 text-[#231B16] font-bold py-3.5 rounded-xl text-xs uppercase tracking-[0.12em] transition"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold py-3.5 rounded-xl text-xs uppercase tracking-[0.12em] shadow-sm border border-amber-300/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
          >
            {submitting ? (
              <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin text-amber-300" />
            ) : (
              <>
                <FontAwesomeIcon icon={faFloppyDisk} className="w-4 h-4 text-amber-300" />
                <span>Perbarui Produk</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}