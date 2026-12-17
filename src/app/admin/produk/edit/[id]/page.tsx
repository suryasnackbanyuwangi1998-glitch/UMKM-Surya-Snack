"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrashCan,
  faCloudArrowUp,
  faCheckCircle,
  faArrowLeft,
  faLayerGroup,
  faPlus,
  faFloppyDisk,
  faBoxesStacked,
  faAward,
  faStar,
  faEyeSlash,
  faEye,
} from "@fortawesome/free-solid-svg-icons";

interface ProductVariant {
  id?: string | number;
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
  is_active?: boolean;
}

const REQUEST_TIMEOUT_MS = 15000;

function sanitizeDigits(value: string): string {
  return value.replace(/\D/g, "");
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
    file.size <= 500 * 1024
  ) {
    return file;
  }

  const maxDimension = 1080;
  const baseName = file.name.replace(/\.[^/.]+$/, "");

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const target = calculateTargetSize(bitmap.width, bitmap.height, maxDimension);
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

function EditProdukContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const isAuthorized = useAdminAuth();

  const rawParamId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const id = rawParamId ? decodeURIComponent(String(rawParamId)).trim() : "";
  const focusedVariantId = (searchParams?.get("variantId") || "").trim();

  const [successMsg, setSuccessMsg] = useState("");

  // Form State Utama Produk
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Makanan");
  const [weight, setWeight] = useState("250 gram");
  const [origin, setOrigin] = useState("Banyuwangi");
  const [expiredDate, setExpiredDate] = useState("");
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
  const [isActive, setIsActive] = useState(true);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [hasScrolledToVariant, setHasScrolledToVariant] = useState(false);

  const previewUrlsRef = useRef<string[]>([]);
  const variantCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const trackedUrls = previewUrlsRef.current;
    return () => {
      trackedUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    setHasScrolledToVariant(false);
  }, [id, focusedVariantId]);

  useEffect(() => {
    if (!isAuthorized) return;

    async function fetchProductDetail(productId: string) {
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
        setPrice(
          data.price !== null && data.price !== undefined
            ? String(Math.round(Number(data.price)))
            : ""
        );
        setCategory(data.category?.trim() === "Minuman" ? "Minuman" : "Makanan");
        setWeight(data.weight || "250 gram");
        setOrigin(data.origin || "Banyuwangi");
        setExpiredDate(data.expired_date || "");
        setStock(
          data.stock !== null && data.stock !== undefined
            ? String(Math.round(Number(data.stock)))
            : "50"
        );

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

        setIsPopular(Boolean(data.is_popular));
        setIsActive(data.is_active === false ? false : true);
        const activeImg = data.image_url || null;
        setImagePreview(activeImg);
        setExistingImageUrl(activeImg);

        if (Array.isArray(data.variants)) {
          setVariants(
            data.variants.map((v: any) => ({
              id: v.id,
              name: v.name || "",
              price:
                v.price !== null && v.price !== undefined
                  ? String(Math.round(Number(v.price)))
                  : "",
              stock:
                v.stock !== null && v.stock !== undefined
                  ? String(Math.round(Number(v.stock)))
                  : "0",
              weight: v.weight || "250 gram",
              origin: v.origin || "Banyuwangi",
              expired_date: v.expired_date || "",
              image_url: v.image_url || "",
              imageFile: null,
              description: v.description || "",
              ingredients: v.ingredients || "",
              key_features: v.key_features || "",
              packaging_standard: v.packaging_standard || "",
              is_popular: Boolean(v.is_popular),
              is_best_seller: Boolean(
                v.is_best_seller ??
                  v.isBestSeller ??
                  String(v.badge || "").trim().toLowerCase() === "best seller"
              ),
              best_seller_reason:
                v.best_seller_reason ||
                v.bestSellerReason ||
                v.best_seller_note ||
                "",
              is_active: v.is_active === false ? false : true,
            }))
          );
        }
      }
    }

    if (id) {
      fetchProductDetail(id);
    }
  }, [isAuthorized, id, router]);

  useEffect(() => {
    if (!focusedVariantId || hasScrolledToVariant || variants.length === 0) {
      return;
    }

    const targetIdx = variants.findIndex(
      (v) =>
        v.id !== undefined &&
        v.id !== null &&
        String(v.id).trim().toLowerCase() === focusedVariantId.toLowerCase()
    );

    if (targetIdx !== -1) {
      const cardEl = variantCardRefs.current[targetIdx];
      if (cardEl) {
        setHasScrolledToVariant(true);
        requestAnimationFrame(() => {
          cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    }
  }, [focusedVariantId, hasScrolledToVariant, variants]);

  if (!isAuthorized) {
    return null;
  }

  const handleToggleMainVisibility = () => {
    if (!id) return;
    const previousActive = isActive;
    const nextActive = !previousActive;

    setIsActive(nextActive);
    setSuccessMsg(
      nextActive
        ? `Produk utama "${name || id}" kembali ditampilkan.`
        : `Produk utama "${name || id}" disembunyikan dari katalog.`
    );
    setTimeout(() => setSuccessMsg(""), 3500);

    supabase
      .from("products")
      .update({
        is_active: nextActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .then(({ error }) => {
        if (error) {
          setIsActive(previousActive);
          alert("Gagal mengubah status produk utama: " + error.message);
        }
      });
  };

  const handleToggleVariantVisibility = (index: number) => {
    const target = variants[index];
    if (!target) return;

    const currentVisible = target.is_active !== false;
    const nextActive = !currentVisible;

    handleVariantChange(index, "is_active", nextActive);

    if (target.id !== undefined && target.id !== null) {
      setSuccessMsg(
        nextActive
          ? `Varian "${target.name || `#${index + 1}`}" kembali ditampilkan.`
          : `Varian "${target.name || `#${index + 1}`}" disembunyikan dari katalog.`
      );
      setTimeout(() => setSuccessMsg(""), 3500);

      supabase
        .from("variant_products")
        .update({ is_active: nextActive })
        .eq("id", target.id)
        .then(({ error }) => {
          if (error) {
            handleVariantChange(index, "is_active", currentVisible);
            alert("Gagal mengubah status varian: " + error.message);
          }
        });
    }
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
      const nextPreview = URL.createObjectURL(rawFile);
      previewUrlsRef.current.push(nextPreview);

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
        is_active: true,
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
      const previewUrl = URL.createObjectURL(rawFile);
      previewUrlsRef.current.push(previewUrl);

      const updated = [...variants];
      updated[index] = {
        ...updated[index],
        imageFile: rawFile,
        image_url: previewUrl,
      };
      setVariants(updated);
    }
  };

  const uploadToGoogleDrive = async (file: File) => {
    const compressed = await compressImageBeforeUpload(file);
    const formData = new FormData();
    formData.append("file", compressed);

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

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();

    const snapshot = {
      id,
      name,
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
      isPopular: Boolean(isPopular),
      isActive,
      mainFile: imageFile,
      fallbackMainImageUrl: existingImageUrl || "",
      variantList: variants.map((v) => ({ ...v })),
    };

    void (async () => {
      try {
        const [finalImageUrl, uploadedVariantUrls] = await Promise.all([
          snapshot.mainFile
            ? uploadToGoogleDrive(snapshot.mainFile)
            : Promise.resolve(snapshot.fallbackMainImageUrl),
          Promise.all(
            snapshot.variantList.map((v) =>
              v.imageFile
                ? uploadToGoogleDrive(v.imageFile)
                : Promise.resolve(null)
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
          const variantActive = v.is_active === false ? false : true;

          return {
            ...(v.id !== undefined ? { id: v.id } : {}),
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
            is_active: variantActive,
            isActive: variantActive,
          };
        });

        const formData = new FormData();
        formData.append("id", snapshot.id);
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
        formData.append("isActive", String(snapshot.isActive));
        formData.append("is_active", String(snapshot.isActive));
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
      } catch (err: any) {
        console.error(
          "Gagal memperbarui produk di latar belakang:",
          err?.message || err
        );
      }
    })();

    setSuccessMsg("Produk dan pengaturan varian berhasil diperbarui!");
    router.push("/admin/produk");
  };

  const hiddenVariantsCount = variants.filter(
    (v) => v.is_active === false
  ).length;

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
          <div className="flex flex-wrap items-center gap-2.5 mt-1">
            <h1 className="text-xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#3b0912] leading-tight">
              Edit Produk
            </h1>
            {id && (
              <span className="text-xs font-semibold bg-amber-50 text-[#3b0912] px-2.5 py-1 rounded-lg border border-amber-200/80 break-all">
                ID: {id}
              </span>
            )}
            {focusedVariantId && (
              <span className="text-xs font-bold bg-amber-100 text-[#8C5613] px-2.5 py-1 rounded-lg border border-amber-300 break-all">
                Fokus Varian: {focusedVariantId}
              </span>
            )}
            {!isActive ? (
              <span className="text-xs font-bold bg-rose-50 text-rose-700 px-2.5 py-1 rounded-lg border border-rose-200 inline-flex items-center gap-1.5">
                <FontAwesomeIcon icon={faEyeSlash} className="w-3 h-3" />
                <span>Produk Utama Disembunyikan</span>
              </span>
            ) : (
              <span className="text-xs font-bold bg-emerald-50 text-[#15803D] px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1.5">
                <FontAwesomeIcon icon={faEye} className="w-3 h-3" />
                <span>Produk Utama Tampil</span>
              </span>
            )}
            {hiddenVariantsCount > 0 && (
              <span className="text-xs font-bold bg-amber-100 text-[#8C5613] px-2.5 py-1 rounded-lg border border-amber-300">
                {hiddenVariantsCount} Varian Disembunyikan
              </span>
            )}
          </div>
        </div>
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

      {/* Form Utama */}
      <form
        onSubmit={handleUpdateProduct}
        className="bg-white border border-stone-200/90 p-4 sm:p-6 md:p-7 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-6"
      >
        {/* Kontrol Sembunyikan Produk Utama Saja */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
            isActive
              ? "bg-[#FAF8F5] border-stone-200/90"
              : "bg-rose-50/70 border-rose-200"
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <input
              type="checkbox"
              id="hideMainProductEdit"
              checked={!isActive}
              onChange={(e) => setIsActive(!e.target.checked)}
              className="w-4 h-4 accent-rose-700 rounded cursor-pointer shrink-0 mt-0.5"
            />
            <div className="min-w-0">
              <label
                htmlFor="hideMainProductEdit"
                className="text-xs sm:text-sm font-bold text-[#3b0912] cursor-pointer flex items-center gap-2 leading-snug"
              >
                <FontAwesomeIcon
                  icon={!isActive ? faEyeSlash : faEye}
                  className={`w-4 h-4 shrink-0 ${
                    !isActive ? "text-rose-700" : "text-[#8C5613]"
                  }`}
                />
                <span>Sembunyikan Produk Utama Ini Saja</span>
              </label>
              <p className="text-xs text-[#6B5A4E] mt-1">
                {!isActive
                  ? "Produk utama disembunyikan. Jika hanya varian tertentu yang stoknya habis, biarkan ini tetap Tampil dan sembunyikan varian di bawah."
                  : "Jika hanya varian tertentu yang habis di UMKM, jangan centang ini—pilih varian yang ingin disembunyikan di daftar varian di bawah."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleMainVisibility}
            className={`w-full sm:w-auto shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold border transition inline-flex items-center justify-center gap-2 cursor-pointer ${
              isActive
                ? "bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200"
                : "bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border-emerald-200"
            }`}
          >
            <FontAwesomeIcon
              icon={isActive ? faEyeSlash : faEye}
              className="w-3.5 h-3.5 shrink-0"
            />
            <span>
              {isActive
                ? "Sembunyikan Produk Utama"
                : "Tampilkan Produk Utama"}
            </span>
          </button>
        </div>

        <div className="min-w-0">
          <label
            htmlFor="productNameInput"
            className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
          >
            Nama Produk
          </label>
          <input
            id="productNameInput"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0">
            <label
              htmlFor="mainPriceInput"
              className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
            >
              Harga Dasar (Rp)
            </label>
            <input
              id="mainPriceInput"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={price}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setPrice(sanitizeDigits(e.target.value))}
              placeholder="Contoh: 30000"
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
              id="isBestSellerEdit"
              checked={isBestSeller}
              onChange={(e) => handleBestSellerToggle(e.target.checked)}
              className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0 mt-0.5 sm:mt-0"
            />
            <label
              htmlFor="isBestSellerEdit"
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            htmlFor="mainStockInput"
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b0912] mb-1.5"
          >
            <FontAwesomeIcon
              icon={faBoxesStacked}
              className="w-3.5 h-3.5 text-[#8C5613] shrink-0"
            />
            <span>Stok Utama Produk</span>
          </label>
          <input
            id="mainStockInput"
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
              className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-y"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
              Keunggulan Utama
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
            <div className="space-y-0.5">
              <label className="text-xs font-bold uppercase tracking-[0.12em] text-[#3b0912] flex items-center gap-2">
                <FontAwesomeIcon
                  icon={faLayerGroup}
                  className="w-4 h-4 text-[#8C5613] shrink-0"
                />
                <span>
                  Varian Produk ({variants.length} Varian) &amp; Status Tampil
                </span>
              </label>
              <p className="text-[11px] text-[#6B5A4E]">
                Pilih varian mana saja yang ingin disembunyikan jika stoknya
                kosong di UMKM.
              </p>
            </div>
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
              {variants.map((variant, index) => {
                const variantVisible = variant.is_active !== false;
                const isFocused =
                  Boolean(focusedVariantId) &&
                  variant.id !== undefined &&
                  variant.id !== null &&
                  String(variant.id).trim().toLowerCase() ===
                    focusedVariantId.toLowerCase();

                return (
                  <div
                    key={variant.id ?? index}
                    ref={(el) => {
                      variantCardRefs.current[index] = el;
                    }}
                    className={`border p-4 rounded-xl space-y-3 shadow-2xs transition ${
                      isFocused
                        ? "bg-amber-50/75 border-amber-400 ring-2 ring-amber-400/70"
                        : variantVisible
                        ? "bg-white border-stone-200"
                        : "bg-rose-50/50 border-rose-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E]">
                          Varian #{index + 1}
                          {variant.name ? ` • ${variant.name}` : ""}
                        </span>
                        {isFocused && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-200/80 border border-amber-400 text-[10px] font-bold text-[#4A0810]">
                            Dipilih dari Pencarian
                          </span>
                        )}
                        {variantVisible ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-[#15803D]">
                            <FontAwesomeIcon icon={faEye} className="w-2.5 h-2.5" />
                            <span>Tampil</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-[10px] font-bold text-rose-800">
                            <FontAwesomeIcon
                              icon={faEyeSlash}
                              className="w-2.5 h-2.5"
                            />
                            <span>Disembunyikan</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleToggleVariantVisibility(index)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition inline-flex items-center gap-1.5 cursor-pointer ${
                            variantVisible
                              ? "bg-amber-50 hover:bg-rose-50 text-[#6B5A4E] hover:text-rose-700 border-stone-200"
                              : "bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border-emerald-200"
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={variantVisible ? faEyeSlash : faEye}
                            className="w-3 h-3"
                          />
                          <span>
                            {variantVisible
                              ? "Sembunyikan Varian Ini"
                              : "Tampilkan Varian Ini"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(index)}
                          className="text-rose-600 hover:text-rose-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0 px-2 py-1.5"
                        >
                          <FontAwesomeIcon
                            icon={faTrashCan}
                            className="w-3.5 h-3.5"
                          />
                          <span>Hapus Varian</span>
                        </button>
                      </div>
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
                          handleVariantChange(
                            index,
                            "expired_date",
                            e.target.value
                          )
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
                          htmlFor={`variantBestSellerReason-${index}`}
                          className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5"
                        >
                          ALASAN BEST SELLER (KENAPA VARIAN INI BEST SELLER?)
                        </label>
                        <textarea
                          id={`variantBestSellerReason-${index}`}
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
                          handleVariantChange(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                        className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2 text-xs sm:text-sm text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] resize-y"
                      />
                      <textarea
                        rows={2}
                        placeholder="Komposisi khusus varian ini..."
                        value={variant.ingredients || ""}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "ingredients",
                            e.target.value
                          )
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
                          handleVariantChange(
                            index,
                            "key_features",
                            e.target.value
                          )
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
                );
              })}
            </div>
          )}
        </div>

        {/* Produk Utama Unggulan */}
        <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 bg-amber-50/60 border border-amber-900/10 rounded-xl">
          <input
            type="checkbox"
            id="isPopularEdit"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
            className="w-4 h-4 accent-[#4A0810] rounded cursor-pointer shrink-0 mt-0.5 sm:mt-0"
          />
          <label
            htmlFor="isPopularEdit"
            className="text-xs sm:text-sm font-semibold text-[#3b0912] cursor-pointer leading-snug"
          >
            Jadikan Produk Utama Unggulan (Tampil di Halaman Utama)
          </label>
        </div>

        {/* Ganti Gambar Utama */}
        <div className="min-w-0">
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
            Ganti Gambar Utama Produk (Opsional)
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <label className="w-full flex-1 cursor-pointer bg-[#FAF8F5] border-2 border-dashed border-stone-300 hover:border-[#4A0810] rounded-xl p-5 text-center transition">
              <FontAwesomeIcon
                icon={faCloudArrowUp}
                className="w-5 h-5 text-[#8C5613] mx-auto mb-1.5"
              />
              <span className="block text-xs sm:text-sm text-[#231B16] font-semibold">
                Pilih file gambar baru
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
            className="flex-1 text-center bg-stone-100 hover:bg-stone-200/80 text-[#231B16] font-bold py-3.5 rounded-xl text-xs uppercase tracking-[0.12em] transition"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="flex-1 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold py-3.5 rounded-xl text-xs uppercase tracking-[0.12em] shadow-sm border border-amber-300/20 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <FontAwesomeIcon
              icon={faFloppyDisk}
              className="w-4 h-4 text-amber-300"
            />
            <span>Perbarui Produk</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditProdukPage() {
  return (
    <Suspense fallback={null}>
      <EditProdukContent />
    </Suspense>
  );
}