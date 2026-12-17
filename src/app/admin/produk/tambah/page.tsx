"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTrashCan,
  faCloudArrowUp,
  faCheckCircle,
  faTriangleExclamation,
  faArrowLeft,
  faLayerGroup,
  faFloppyDisk,
  faRepeat,
  faBoxesStacked,
  faAward,
  faStar,
} from "@fortawesome/free-solid-svg-icons";

interface ProductVariant {
  name: string;
  price: string;
  stock: string;
  weight: string;
  origin: string;
  expired_date?: string;
  image_url: string;
  imageFile?: File | null;
  description?: string;
  ingredients?: string;
  key_features?: string;
  packaging_standard?: string;
  is_popular?: boolean;
  is_best_seller?: boolean;
  best_seller_reason?: string;
}

const REQUEST_TIMEOUT_MS = 20000;

function sanitizeDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function sanitizeManualId(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 40);
}

function parseExactInteger(value: string | number | null | undefined): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.trunc(value) : 0;
  }
  if (typeof value === "string") {
    const cleaned = sanitizeDigits(value);
    return cleaned ? parseInt(cleaned, 10) : 0;
  }
  return 0;
}

function generateNextAutoNumber(rows: Array<Record<string, any>>): string {
  let maxNumber = rows.length;

  for (const row of rows) {
    const candidateFields = [
      row?.auto_number,
      row?.autoNumber,
      row?.nomor_urut,
      row?.no_urut,
      row?.id,
    ];

    for (const rawVal of candidateFields) {
      const str = String(rawVal ?? "").trim();
      if (/^\d+$/.test(str)) {
        const parsed = parseInt(str, 10);
        if (Number.isFinite(parsed) && parsed > maxNumber) {
          maxNumber = parsed;
        }
      }
    }
  }

  return String(maxNumber + 1).padStart(3, "0");
}

function calculateTargetSize(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  if (width >= height) {
    return {
      width: maxDimension,
      height: Math.max(1, Math.round((height * maxDimension) / width)),
    };
  }
  return {
    width: Math.max(1, Math.round((width * maxDimension) / height)),
    height: maxDimension,
  };
}

async function compressImageBeforeUpload(file: File): Promise<File> {
  if (
    typeof window === "undefined" ||
    !file?.type?.startsWith("image/") ||
    file.type === "image/gif" ||
    file.size <= 600 * 1024
  ) {
    return file;
  }

  const maxDimension = 1080;
  const baseName = file.name.replace(/\.[^/.]+$/, "");

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const target = calculateTargetSize(
        bitmap.width,
        bitmap.height,
        maxDimension
      );
      const canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        bitmap.close();
        return file;
      }
      ctx.drawImage(bitmap, 0, 0, target.width, target.height);
      bitmap.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.78)
      );
      if (blob && blob.size < file.size) {
        return new File([blob], `${baseName}.jpg`, {
          type: "image/jpeg",
          lastModified: Date.now(),
        });
      }
      return file;
    } catch {
      // Lanjut ke fallback Image element
    }
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const target = calculateTargetSize(img.width, img.height, maxDimension);
      const canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, target.width, target.height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], `${baseName}.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            })
          );
        },
        "image/jpeg",
        0.78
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
      throw new Error(
        "Proses terlalu lama (timeout). Periksa koneksi lalu coba lagi."
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default function TambahProdukPage() {
  const router = useRouter();
  const isAuthorized = useAdminAuth();

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [addedCount, setAddedCount] = useState(0);
  const [autoIdNumber, setAutoIdNumber] = useState("001");

  // Form State Utama Produk
  const [manualId, setManualId] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Makanan");
  const [weight, setWeight] = useState("250 gram");
  const [origin, setOrigin] = useState("Banyuwangi");
  const [expiredDate, setExpiredDate] = useState("");
  const [stock, setStock] = useState("50");
  const [badge, setBadge] = useState("Best Seller");
  const [isBestSeller, setIsBestSeller] = useState(true);
  const [bestSellerReason, setBestSellerReason] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [packagingStandard, setPackagingStandard] = useState(
    "Mika Plastik Transparan Eksklusif"
  );
  const [keyFeatures, setKeyFeatures] = useState(
    "Tanpa Bahan Pengawet.\nResep Warisan Leluhur.\nGurih & Renyah."
  );
  const [isPopular, setIsPopular] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const previewUrlsRef = useRef<string[]>([]);

  const fetchNextAutoNumber = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*");
    if (!error && Array.isArray(data)) {
      setAutoIdNumber(generateNextAutoNumber(data));
    } else {
      setAutoIdNumber((prev) => {
        const currentNum = parseInt(prev, 10);
        return String((Number.isFinite(currentNum) ? currentNum : 0) + 1).padStart(
          3,
          "0"
        );
      });
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) return;
    void fetchNextAutoNumber();
  }, [isAuthorized, fetchNextAutoNumber]);

  useEffect(() => {
    const trackedUrls = previewUrlsRef.current;
    return () => {
      trackedUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  if (!isAuthorized) {
    return null;
  }

  const trackPreviewUrl = (url: string) => {
    previewUrlsRef.current.push(url);
    return url;
  };

  const resetFormFields = () => {
    setManualId("");
    setName("");
    setPrice("");
    setCategory("Makanan");
    setWeight("250 gram");
    setOrigin("Banyuwangi");
    setExpiredDate("");
    setStock("50");
    setBadge("Best Seller");
    setIsBestSeller(true);
    setBestSellerReason("");
    setDescription("");
    setIngredients("");
    setPackagingStandard("Mika Plastik Transparan Eksklusif");
    setKeyFeatures(
      "Tanpa Bahan Pengawet.\nResep Warisan Leluhur.\nGurih & Renyah."
    );
    setIsPopular(false);
    setImageFile(null);
    setImagePreview(null);
    setVariants([]);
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const rawFile = e.target.files[0];
      const nextPreview = trackPreviewUrl(URL.createObjectURL(rawFile));

      setImageFile(rawFile);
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
        expired_date: "",
        image_url: "",
        imageFile: null,
        description: "",
        ingredients: "",
        key_features: "",
        packaging_standard: "",
        is_popular: false,
        is_best_seller: false,
        best_seller_reason: "",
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
    const nextValue =
      field === "price" || field === "stock"
        ? sanitizeDigits(String(value ?? ""))
        : value;
    updated[index] = { ...updated[index], [field]: nextValue };
    setVariants(updated);
  };

  const handleVariantImageChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      const rawFile = e.target.files[0];
      const previewUrl = trackPreviewUrl(URL.createObjectURL(rawFile));

      const updated = [...variants];
      updated[index] = {
        ...updated[index],
        imageFile: rawFile,
        image_url: previewUrl,
      };
      setVariants(updated);
    }
  };

  const uploadToGoogleDrive = async (file: File): Promise<string> => {
    const compressed = await compressImageBeforeUpload(file);
    const formData = new FormData();
    formData.append("file", compressed);

    const res = await fetchWithTimeout("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) {
      throw new Error(
        data.error || data.message || "Gagal mengunggah gambar ke Google Drive"
      );
    }

    const uploadedUrl =
      data.imageUrl ||
      data.url ||
      data.publicUrl ||
      data.viewLink ||
      data.webViewLink ||
      "";
    if (!uploadedUrl) {
      throw new Error("URL gambar dari Google Drive tidak diterima.");
    }
    return uploadedUrl;
  };

  const submitProduct = async (mode: "exit" | "again") => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg("Nama produk wajib diisi sebelum disimpan.");
      return;
    }

    const cleanedManualId = sanitizeManualId(manualId).trim();
    if (!cleanedManualId) {
      setErrorMsg("ID produk manual wajib diisi sebelum disimpan.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");

    const currentAutoNum = autoIdNumber;

    const snapshot = {
      id: cleanedManualId,
      autoNumber: currentAutoNum,
      name: trimmedName,
      price: parseExactInteger(price),
      category,
      weight,
      origin,
      expiredDate: expiredDate.trim(),
      stock: parseExactInteger(stock),
      badge: isBestSeller && !badge ? "Best Seller" : badge,
      isBestSeller,
      bestSellerReason: bestSellerReason.trim(),
      description,
      ingredients,
      packagingStandard,
      keyFeatures,
      isPopular,
      mainFile: imageFile,
      variantList: variants.map((v) => ({ ...v })),
    };

    try {
      const [finalImageUrl, uploadedVariantUrls] = await Promise.all([
        snapshot.mainFile
          ? uploadToGoogleDrive(snapshot.mainFile)
          : Promise.resolve(""),
        Promise.all(
          snapshot.variantList.map((v) =>
            v.imageFile
              ? uploadToGoogleDrive(v.imageFile)
              : Promise.resolve("")
          )
        ),
      ]);

      const processedVariants = snapshot.variantList.map((v, idx) => {
        const uploadedUrl = uploadedVariantUrls[idx];
        const fallbackUrl = v.image_url?.startsWith("blob:")
          ? ""
          : v.image_url || "";
        const variantImgUrl = uploadedUrl || fallbackUrl;

        const variantBestSeller = Boolean(v.is_best_seller);
        const variantReason = (v.best_seller_reason || "").trim();
        const exactVariantPrice = parseExactInteger(v.price);
        const exactVariantStock = parseExactInteger(v.stock);
        const variantExpiredDate = (v.expired_date || "").trim();

        return {
          name: v.name,
          price: exactVariantPrice,
          stock: exactVariantStock,
          weight: v.weight || "250 gram",
          origin: v.origin || "Banyuwangi",
          expired_date: variantExpiredDate,
          image_url: variantImgUrl,
          description: v.description || "",
          ingredients: v.ingredients || "",
          key_features: v.key_features || "",
          packaging_standard: v.packaging_standard || "",
          is_popular: Boolean(v.is_popular),
          is_best_seller: variantBestSeller,
          isBestSeller: variantBestSeller,
          best_seller_reason: variantReason,
          bestSellerReason: variantReason,
        };
      });

      const formData = new FormData();
      formData.append("id", snapshot.id);
      formData.append("auto_number", snapshot.autoNumber);
      formData.append("autoNumber", snapshot.autoNumber);
      formData.append("name", snapshot.name);
      formData.append("price", String(snapshot.price));
      formData.append("category", snapshot.category);
      formData.append("weight", snapshot.weight);
      formData.append("origin", snapshot.origin);
      formData.append("expired_date", snapshot.expiredDate);
      formData.append("stock", String(snapshot.stock));
      formData.append("badge", snapshot.badge);
      formData.append("is_best_seller", String(snapshot.isBestSeller));
      formData.append("isBestSeller", String(snapshot.isBestSeller));
      formData.append("best_seller_reason", snapshot.bestSellerReason);
      formData.append("bestSellerReason", snapshot.bestSellerReason);
      formData.append("description", snapshot.description);
      formData.append("ingredients", snapshot.ingredients);
      formData.append("packaging_standard", snapshot.packagingStandard);
      formData.append("key_features", snapshot.keyFeatures);
      formData.append("is_popular", String(snapshot.isPopular));
      formData.append("image_url", finalImageUrl);
      formData.append("variants", JSON.stringify(processedVariants));

      const res = await fetchWithTimeout("/api/products", {
        method: "POST",
        body: formData,
      });
      const result = await res.json().catch(() => ({}));

      if (!res.ok || result.success === false) {
        throw new Error(
          result.message || result.error || "Gagal menyimpan produk ke database."
        );
      }

      setAddedCount((prev) => prev + 1);
      router.refresh();

      if (mode === "again") {
        resetFormFields();
        await fetchNextAutoNumber();
        setSuccessMsg(
          `Produk "${snapshot.name}" (ID: ${snapshot.id} • No. Otomatis: ${snapshot.autoNumber}) berhasil disimpan! Silakan lanjut input produk berikutnya.`
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setSuccessMsg(
          `Produk "${snapshot.name}" (ID: ${snapshot.id} • No. Otomatis: ${snapshot.autoNumber}) berhasil disimpan!`
        );
        router.push("/admin/produk");
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message || "Terjadi kesalahan saat menyimpan produk baru."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    void submitProduct("exit");
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-4xl mx-auto space-y-5 sm:space-y-7 bg-[#FAF8F5] min-h-screen text-[#231B16] font-sans antialiased overflow-x-hidden">
      {/* Header Halaman */}
      <div className="bg-white border border-stone-200/90 p-5 sm:p-7 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/produk"
            className="text-xs font-semibold text-[#3b0912] hover:text-[#8C5613] transition inline-flex items-center gap-1.5 mb-2"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="w-3.5 h-3.5 shrink-0"
            />
            <span>Kembali ke Manajemen Produk</span>
          </Link>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C5613]">
            Katalog Produk
          </span>
          <h1 className="text-xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#3b0912] leading-tight mt-1">
            Tambah Produk Baru
          </h1>
        </div>

        {addedCount > 0 && (
          <div className="bg-amber-50 border border-amber-200/90 px-4 py-2.5 rounded-xl text-left sm:text-right shrink-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#8C5613]">
              Tersimpan Sesi Ini
            </span>
            <span className="text-base font-extrabold text-[#3b0912]">
              {addedCount} Produk
            </span>
          </div>
        )}
      </div>

      {/* Notifikasi Berhasil */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-900 flex items-center gap-2.5 shadow-2xs">
          <FontAwesomeIcon
            icon={faCheckCircle}
            className="w-4 h-4 text-emerald-600 shrink-0"
          />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Notifikasi Gagal */}
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-900 flex items-center gap-2.5 shadow-2xs">
          <FontAwesomeIcon
            icon={faTriangleExclamation}
            className="w-4 h-4 text-rose-600 shrink-0"
          />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Form Utama */}
      <form
        onSubmit={handleSaveProduct}
        className="bg-white border border-stone-200/90 p-4 sm:p-6 md:p-7 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6"
      >
        <div className="min-w-0">
          <label
            htmlFor="productNameAddInput"
            className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
          >
            Nama Produk
          </label>
          <input
            id="productNameAddInput"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Sticks Original"
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>

        {/* ID Produk Manual & Nomor ID Otomatis di Sampingnya */}
        <div className="bg-[#FAF8F5] border border-stone-200/90 p-4 sm:p-5 rounded-2xl space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-8 min-w-0">
              <label
                htmlFor="productManualIdInput"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
              >
                ID Produk (Setting Manual)
              </label>
              <input
                id="productManualIdInput"
                type="text"
                required
                value={manualId}
                onChange={(e) => setManualId(sanitizeManualId(e.target.value))}
                placeholder="Contoh: STICKS-ORI"
                className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#3b0912] focus:outline-none focus:border-[#4A0810] transition"
              />
            </div>

            <div className="sm:col-span-4 min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C5613] mb-1.5">
                Nomor ID Otomatis
              </span>
              <div className="w-full bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6B5A4E]">
                  No. Urut
                </span>
                <span className="text-sm font-extrabold text-[#3b0912] tracking-wider">
                  {autoIdNumber}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#6B5A4E]">
            ID produk diinput manual sesuai format produk, sedangkan nomor ID otomatis di sampingnya (001, 002, 003, dst.) terisi otomatis saat tambah data[cite: 2, 3].
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label
              htmlFor="mainPriceAddInput"
              className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
            >
              Harga Dasar (Rp)
            </label>
            <input
              id="mainPriceAddInput"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={price}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setPrice(sanitizeDigits(e.target.value))}
              placeholder="Contoh: 25000"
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
        <div className="space-y-3.5 bg-[#FFFDF5] p-4 sm:p-5 rounded-2xl border border-amber-200/80">
          <div className="flex items-start sm:items-center gap-3">
            <input
              type="checkbox"
              id="isBestSeller"
              checked={isBestSeller}
              onChange={(e) => handleBestSellerToggle(e.target.checked)}
              className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0 mt-0.5 sm:mt-0"
            />
            <label
              htmlFor="isBestSeller"
              className="text-xs sm:text-sm font-bold text-[#3b0912] cursor-pointer flex items-center gap-2 leading-snug"
            >
              <FontAwesomeIcon
                icon={faAward}
                className="w-4 h-4 text-[#8C5613] shrink-0"
              />
              <span>Tandai Produk Ini sebagai Best Seller</span>
            </label>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="bestSellerReason"
              className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
            >
              Alasan Best Seller (Kenapa Produk Ini Best Seller?)
            </label>
            <textarea
              id="bestSellerReason"
              rows={2}
              value={bestSellerReason}
              onChange={(e) => setBestSellerReason(e.target.value)}
              placeholder="Contoh: Paling sering dipesan pelanggan, tekstur renyah tahan lama, dan cocok untuk oleh-oleh khas Banyuwangi..."
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Berat Produk
            </label>
            <input
              type="text"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Contoh: 250 gram"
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
              placeholder="Contoh: Banyuwangi"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Expired / Masa Simpan
            </label>
            <input
              type="text"
              value={expiredDate}
              onChange={(e) => setExpiredDate(e.target.value)}
              placeholder="Contoh: 15 Mei 2027"
              className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="mainStockAddInput"
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912] mb-1.5"
          >
            <FontAwesomeIcon
              icon={faBoxesStacked}
              className="w-3.5 h-3.5 text-[#8C5613] shrink-0"
            />
            <span>Stok Utama Produk</span>
          </label>
          <input
            id="mainStockAddInput"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={stock}
            onWheel={(e) => e.currentTarget.blur()}
            onChange={(e) => setStock(sanitizeDigits(e.target.value))}
            className="w-full min-w-0 bg-amber-50/70 border border-amber-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#3b0912] font-bold focus:outline-none focus:border-[#4A0810] transition"
          />
        </div>

        {/* Informasi & Deskripsi Produk Utama */}
        <div className="space-y-4 bg-[#FAF8F5]/80 p-4 sm:p-5 rounded-2xl border border-stone-200/90">
          <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            Informasi &amp; Deskripsi Produk Utama
          </h4>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Deskripsi Produk
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan keterangan lengkap produk..."
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Keunggulan Utama (Enter per baris)
            </label>
            <textarea
              rows={3}
              value={keyFeatures}
              onChange={(e) => setKeyFeatures(e.target.value)}
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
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
                className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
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

        {/* Varian Produk Lengkap */}
        <div className="border border-amber-900/15 bg-amber-50/35 p-4 sm:p-5 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="text-xs font-bold uppercase tracking-[0.12em] text-[#3b0912] flex items-center gap-2">
              <FontAwesomeIcon
                icon={faLayerGroup}
                className="w-4 h-4 text-[#8C5613] shrink-0"
              />
              <span>Varian Produk &amp; Keterangan Khusus</span>
            </label>
            <button
              type="button"
              onClick={handleAddVariant}
              className="w-full sm:w-auto justify-center bg-[#4A0810] hover:bg-[#36050B] text-amber-100 text-[11px] font-bold px-3.5 py-2.5 rounded-xl uppercase tracking-widest flex items-center gap-1.5 cursor-pointer transition shrink-0"
            >
              <FontAwesomeIcon
                icon={faPlus}
                className="w-3 h-3 text-amber-300"
              />
              <span>Tambah Varian</span>
            </button>
          </div>

          {variants.length === 0 ? (
            <p className="text-xs text-[#6B5A4E] italic">
              Belum ada varian ditambahkan.
            </p>
          ) : (
            <div className="space-y-4">
              {variants.map((variant, index) => (
                <div
                  key={index}
                  className="bg-white border border-stone-200 p-4 rounded-xl space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-stone-100">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E]">
                      Varian #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="text-rose-600 hover:text-rose-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0"
                    >
                      <FontAwesomeIcon
                        icon={faTrashCan}
                        className="w-3.5 h-3.5"
                      />
                      <span>Hapus Varian</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Nama Varian (Cth: Rasa Keju)"
                      value={variant.name}
                      onChange={(e) =>
                        handleVariantChange(index, "name", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="Harga Varian (Rp)"
                      value={variant.price}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) =>
                        handleVariantChange(index, "price", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="Stok Varian"
                      value={variant.stock}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) =>
                        handleVariantChange(index, "stock", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#3b0912] font-bold focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Berat Varian (Cth: 250 gram)"
                      value={variant.weight}
                      onChange={(e) =>
                        handleVariantChange(index, "weight", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="text"
                      placeholder="Asal Varian (Cth: Banyuwangi)"
                      value={variant.origin}
                      onChange={(e) =>
                        handleVariantChange(index, "origin", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                    <input
                      type="text"
                      placeholder="Expired / Masa Simpan (Cth: 15 Mei 2027)"
                      value={variant.expired_date || ""}
                      onChange={(e) =>
                        handleVariantChange(index, "expired_date", e.target.value)
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  {/* Tandai Varian Ini sebagai Best Seller */}
                  <div className="space-y-3 bg-[#FFFDF5] p-4 rounded-xl border border-amber-200/80">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                      <label className="flex items-center gap-2.5 text-xs font-bold text-[#3b0912] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(variant.is_best_seller)}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "is_best_seller",
                              e.target.checked
                            )
                          }
                          className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0"
                        />
                        <FontAwesomeIcon
                          icon={faAward}
                          className="w-3.5 h-3.5 text-[#8C5613] shrink-0"
                        />
                        <span>Tandai Varian Ini sebagai Best Seller</span>
                      </label>

                      <label className="flex items-center gap-2.5 text-xs font-bold text-[#3b0912] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(variant.is_popular)}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "is_popular",
                              e.target.checked
                            )
                          }
                          className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0"
                        />
                        <FontAwesomeIcon
                          icon={faStar}
                          className="w-3.5 h-3.5 text-[#8C5613] shrink-0"
                        />
                        <span>Jadikan Produk Utama Unggulan</span>
                      </label>
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor={`variantAddBestSellerReason-${index}`}
                        className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
                      >
                        ALASAN BEST SELLER (KENAPA VARIAN INI BEST SELLER?)
                      </label>
                      <textarea
                        id={`variantAddBestSellerReason-${index}`}
                        rows={2}
                        placeholder="Contoh: Paling sering dipesan pelanggan, tekstur renyah tahan lama, dan cocok untuk oleh-oleh khas Banyuwangi..."
                        value={variant.best_seller_reason || ""}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "best_seller_reason",
                            e.target.value
                          )
                        }
                        className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
                      />
                    </div>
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
                        handleVariantChange(
                          index,
                          "packaging_standard",
                          e.target.value
                        )
                      }
                      className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="cursor-pointer bg-[#FAF8F5] border border-dashed border-stone-300 hover:border-[#4A0810] px-3.5 py-2.5 rounded-lg text-xs text-[#231B16] font-semibold inline-flex items-center gap-2 transition">
                      <FontAwesomeIcon
                        icon={faCloudArrowUp}
                        className="w-4 h-4 text-[#8C5613] shrink-0"
                      />
                      <span>
                        {variant.image_url
                          ? "Ganti Gambar Varian"
                          : "Upload Gambar Varian"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleVariantImageChange(index, e)}
                        className="hidden"
                      />
                    </label>
                    {variant.image_url && (
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-stone-200 shrink-0">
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

        {/* Produk Utama Unggulan */}
        <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 bg-amber-50/60 border border-amber-900/10 rounded-xl">
          <input
            type="checkbox"
            id="isPopular"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
            className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0 mt-0.5 sm:mt-0"
          />
          <label
            htmlFor="isPopular"
            className="text-xs sm:text-sm font-semibold text-[#3b0912] cursor-pointer leading-snug"
          >
            Jadikan Produk Utama Unggulan (Tampil di Halaman Utama)
          </label>
        </div>

        {/* Unggah Gambar Utama */}
        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Unggah Gambar Utama Produk
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <label className="w-full flex-1 cursor-pointer bg-[#FAF8F5] border-2 border-dashed border-stone-300 hover:border-[#4A0810] rounded-xl p-5 text-center transition">
              <FontAwesomeIcon
                icon={faCloudArrowUp}
                className="w-5 h-5 text-[#8C5613] mx-auto mb-1.5"
              />
              <span className="block text-xs sm:text-sm text-[#231B16] font-semibold">
                Pilih file gambar utama
              </span>
              <span className="block text-[11px] text-[#6B5A4E] mt-0.5">
                JPG, PNG, atau WebP (otomatis dioptimalkan)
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
                className="w-24 h-24 sm:w-20 sm:h-20 mx-auto sm:mx-0 rounded-xl object-cover border border-stone-200 shrink-0"
              />
            )}
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          <Link
            href="/admin/produk"
            className="sm:w-32 text-center bg-stone-100 hover:bg-stone-200/80 text-[#231B16] font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-[0.12em] transition"
          >
            Batal
          </Link>
          <button
            type="button"
            onClick={() => {
              void submitProduct("again");
            }}
            className="flex-1 bg-amber-50 hover:bg-amber-100 text-[#3b0912] font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-[0.12em] border border-amber-300 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <FontAwesomeIcon
              icon={faRepeat}
              className="w-3.5 h-3.5 text-[#8C5613]"
            />
            <span>Simpan &amp; Tambah Lagi</span>
          </button>
          <button
            type="submit"
            className="flex-1 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-[0.12em] shadow-sm border border-amber-300/20 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <FontAwesomeIcon
              icon={faFloppyDisk}
              className="w-4 h-4 text-amber-300"
            />
            <span>Simpan Produk Baru</span>
          </button>
        </div>
      </form>
    </div>
  );
}