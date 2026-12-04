// src/app/api/products/route.js
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Helper pembentuk ID inisial huruf depan (sama persis dengan aturan SQL di Supabase)
function generateAcronymBase(productName) {
  const words = (productName || "")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "prd";
  return words.map((w) => w[0]).join("");
}

// Cari ID unik jika akronim baru sudah dipakai produk lain
async function getUniqueProductId(productName, currentId) {
  const base = generateAcronymBase(productName);

  // Jika ID saat ini sudah sesuai pola akronim nama baru (misal "ogm" atau "ogm-2"), pertahankan ID lama
  if (currentId === base || currentId?.startsWith(`${base}-`)) {
    return currentId;
  }

  let candidate = base;
  let counter = 2;

  while (true) {
    const { data } = await supabase
      .from("products")
      .select("id")
      .eq("id", candidate)
      .maybeSingle();

    if (!data) return candidate;
    candidate = `${base}-${counter}`;
    counter++;
  }
}

function parseKeyFeatures(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        // Fallback ke split baris
      }
    }
    return trimmed
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

function resolveBestSellerState(formData) {
  const rawBadge = (formData.get("badge") || "").toString().trim();
  const explicitBestSeller =
    formData.get("isBestSeller") === "true" ||
    formData.get("is_best_seller") === "true";
  const explicitFalse =
    formData.get("isBestSeller") === "false" ||
    formData.get("is_best_seller") === "false";

  const isBestSeller = explicitBestSeller
    ? true
    : explicitFalse
    ? false
    : rawBadge.toLowerCase() === "best seller";

  let badge = rawBadge || null;
  if (isBestSeller && !badge) {
    badge = "Best Seller";
  } else if (!isBestSeller && rawBadge.toLowerCase() === "best seller") {
    badge = null;
  }

  const rawReason =
    formData.get("best_seller_reason") ??
    formData.get("bestSellerReason") ??
    "";
  const best_seller_reason = rawReason.toString().trim() || null;

  return { isBestSeller, badge, best_seller_reason };
}

function formatProductForClient(row) {
  const isBestSeller =
    Boolean(row.is_best_seller) ||
    Boolean(row.isBestSeller) ||
    (typeof row.badge === "string" &&
      row.badge.trim().toLowerCase() === "best seller");

  const isFeatured = Boolean(row.is_popular) || Boolean(row.isFeatured);
  const bestSellerReason =
    row.best_seller_reason || row.bestSellerReason || "";

  return {
    ...row,
    image: row.image_url || row.image || "",
    isFeatured,
    isBestSeller,
    best_seller_reason: bestSellerReason,
    bestSellerReason,
    isActive: row.is_active === false ? false : true,
    keyFeatures: parseKeyFeatures(row.key_features || row.keyFeatures),
    variants: Array.isArray(row.variants) ? row.variants : [],
  };
}

function buildVariantRows(productId, variants) {
  return variants.map((v) => ({
    product_id: productId,
    name: v.name || v.label || "",
    price: v.price ? parseFloat(v.price) : 0,
    stock: v.stock ? parseInt(v.stock, 10) : 0,
    weight: v.weight || null,
    origin: v.origin || null,
    image_url: v.image_url || null,
    description: v.description || null,
    ingredients: v.ingredients || null,
    key_features: v.key_features || null,
    packaging_standard: v.packaging_standard || null,
    is_popular: Boolean(v.is_popular),
    is_best_seller: Boolean(v.is_best_seller ?? v.isBestSeller),
    best_seller_reason:
      (v.best_seller_reason ?? v.bestSellerReason ?? "").toString().trim() ||
      null,
  }));
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*, variants:variant_products(*)")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const formatted = (data || []).map(formatProductForClient);
    return NextResponse.json({ success: true, products: formatted });
  } catch (error) {
    console.error("API Error (GET):", error?.message || error);
    return NextResponse.json(
      { success: false, message: error?.message || "Gagal memuat data produk." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();

    const name = (formData.get("name") || "").toString().trim();
    if (!name) {
      return NextResponse.json(
        { success: false, message: "Nama produk wajib diisi." },
        { status: 400 }
      );
    }

    const rawPrice = formData.get("price");
    const price =
      rawPrice !== null && rawPrice !== ""
        ? parseFloat(rawPrice.toString())
        : null;

    const category = (formData.get("category") || "Makanan").toString().trim();
    const weight = formData.get("weight")
      ? formData.get("weight").toString()
      : null;
    const origin = formData.get("origin")
      ? formData.get("origin").toString()
      : null;
    const stock = formData.get("stock")
      ? parseInt(formData.get("stock").toString(), 10)
      : 0;

    const { isBestSeller, badge, best_seller_reason } =
      resolveBestSellerState(formData);

    const description = formData.get("description")
      ? formData.get("description").toString()
      : null;
    const ingredients = formData.get("ingredients")
      ? formData.get("ingredients").toString()
      : null;
    const packaging_standard = formData.get("packaging_standard")
      ? formData.get("packaging_standard").toString()
      : null;

    const rawKeyFeatures =
      formData.get("key_features") ?? formData.get("keyFeatures");
    const key_features = rawKeyFeatures ? rawKeyFeatures.toString() : null;

    const is_popular =
      formData.get("is_popular") === "true" ||
      formData.get("isFeatured") === "true";
    const is_active = formData.get("isActive") === "false" ? false : true;

    const image_url =
      (formData.get("image_url") || formData.get("image") || "")
        .toString()
        .trim() || null;

    const variantsRaw = formData.get("variants");
    let variants = [];
    if (variantsRaw) {
      const parsed = JSON.parse(variantsRaw.toString());
      variants = Array.isArray(parsed) ? parsed : [];
    }

    // 1. Simpan produk utama ke tabel "products"
    const { data: productData, error: productError } = await supabase
      .from("products")
      .insert([
        {
          name,
          price,
          category,
          weight,
          origin,
          stock,
          badge,
          description,
          ingredients,
          packaging_standard,
          key_features,
          is_popular,
          is_best_seller: isBestSeller,
          best_seller_reason,
          is_active,
          image_url,
        },
      ])
      .select()
      .single();

    if (productError) throw productError;

    const productId = productData.id;

    // 2. Simpan varian ke tabel "variant_products" jika ada
    if (variants.length > 0) {
      const variantsToInsert = buildVariantRows(productId, variants);

      const { error: variantError } = await supabase
        .from("variant_products")
        .insert(variantsToInsert);

      if (variantError) {
        await supabase.from("products").delete().eq("id", productId);
        throw variantError;
      }
    }

    return NextResponse.json({
      success: true,
      id: productId,
      message: "Produk berhasil ditambahkan",
    });
  } catch (error) {
    console.error("API Error (POST):", error?.message || error);
    return NextResponse.json(
      { success: false, message: error?.message || "Gagal menambahkan produk." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const formData = await request.formData();

    const oldId = (formData.get("id") || "").toString().trim();
    const name = (formData.get("name") || "").toString().trim();

    if (!oldId || !name) {
      return NextResponse.json(
        { success: false, message: "ID dan nama produk wajib diisi." },
        { status: 400 }
      );
    }

    const rawPrice = formData.get("price");
    const price =
      rawPrice !== null && rawPrice !== ""
        ? parseFloat(rawPrice.toString())
        : null;

    const category = (formData.get("category") || "Makanan").toString().trim();
    const weight = formData.get("weight")
      ? formData.get("weight").toString()
      : null;
    const origin = formData.get("origin")
      ? formData.get("origin").toString()
      : null;
    const stock = formData.get("stock")
      ? parseInt(formData.get("stock").toString(), 10)
      : 0;

    const { isBestSeller, badge, best_seller_reason } =
      resolveBestSellerState(formData);

    const description = formData.get("description")
      ? formData.get("description").toString()
      : null;
    const ingredients = formData.get("ingredients")
      ? formData.get("ingredients").toString()
      : null;
    const packaging_standard = formData.get("packaging_standard")
      ? formData.get("packaging_standard").toString()
      : null;

    const rawKeyFeatures =
      formData.get("key_features") ?? formData.get("keyFeatures");
    const key_features = rawKeyFeatures ? rawKeyFeatures.toString() : null;

    const is_popular =
      formData.get("is_popular") === "true" ||
      formData.get("isFeatured") === "true";
    const is_active = formData.get("isActive") === "false" ? false : true;

    const image_url =
      (formData.get("image_url") || formData.get("image") || "")
        .toString()
        .trim() || null;

    const variantsRaw = formData.get("variants");
    let variants = [];
    if (variantsRaw) {
      const parsed = JSON.parse(variantsRaw.toString());
      variants = Array.isArray(parsed) ? parsed : [];
    }

    // Hitung ID baru berdasarkan inisial huruf depan nama produk yang diedit
    const newId = await getUniqueProductId(name, oldId);

    // Ambil varian lama sebagai cadangan jika update produk gagal
    const { data: oldVariants } = await supabase
      .from("variant_products")
      .select("*")
      .eq("product_id", oldId);

    // 1. Hapus varian lama dulu agar tidak bentrok dengan foreign key jika ID berubah
    const { error: deleteVarError } = await supabase
      .from("variant_products")
      .delete()
      .eq("product_id", oldId);

    if (deleteVarError) throw deleteVarError;

    // 2. Update data produk utama (termasuk ID baru jika nama berubah)
    const { error: updateError } = await supabase
      .from("products")
      .update({
        id: newId,
        name,
        price,
        category,
        weight,
        origin,
        stock,
        badge,
        description,
        ingredients,
        packaging_standard,
        key_features,
        is_popular,
        is_best_seller: isBestSeller,
        best_seller_reason,
        is_active,
        image_url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", oldId);

    if (updateError) {
      if (oldVariants && oldVariants.length > 0) {
        const restored = oldVariants.map(({ id: _ignored, ...rest }) => rest);
        await supabase.from("variant_products").insert(restored);
      }
      throw updateError;
    }

    // 3. Masukkan kembali varian dengan product_id yang terbaru (newId)
    if (variants.length > 0) {
      const variantsToInsert = buildVariantRows(newId, variants);

      const { error: variantError } = await supabase
        .from("variant_products")
        .insert(variantsToInsert);

      if (variantError) throw variantError;
    }

    return NextResponse.json({
      success: true,
      id: newId,
      message: "Produk berhasil diperbarui",
    });
  } catch (error) {
    console.error("API Error (PUT):", error?.message || error);
    return NextResponse.json(
      { success: false, message: error?.message || "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawId = searchParams.get("id");
    const targetId = rawId ? decodeURIComponent(rawId).trim() : "";

    if (!targetId) {
      return NextResponse.json(
        { success: false, message: "ID produk wajib disertakan untuk menghapus." },
        { status: 400 }
      );
    }

    // Pastikan hanya 1 produk yang cocok dengan targetId
    const { data: matchedProducts, error: checkError } = await supabase
      .from("products")
      .select("id")
      .eq("id", targetId);

    if (checkError) throw checkError;

    if (!Array.isArray(matchedProducts) || matchedProducts.length === 0) {
      return NextResponse.json(
        { success: false, message: `Produk dengan ID "${targetId}" tidak ditemukan.` },
        { status: 404 }
      );
    }

    if (matchedProducts.length > 1) {
      return NextResponse.json(
        { success: false, message: "Penghapusan dibatalkan: ID produk tidak unik." },
        { status: 409 }
      );
    }

    // Hapus varian khusus produk ini terlebih dahulu
    const { error: variantDeleteError } = await supabase
      .from("variant_products")
      .delete()
      .eq("product_id", targetId);

    if (variantDeleteError) throw variantDeleteError;

    // Hapus tepat 1 produk utama yang dituju
    const { data: deletedProducts, error: productDeleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", targetId)
      .select("id");

    if (productDeleteError) throw productDeleteError;

    const deletedIds = Array.isArray(deletedProducts)
      ? deletedProducts.map((row) => row.id)
      : [];

    if (deletedIds.length !== 1) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Produk tidak terhapus. Periksa kebijakan RLS/delete di Supabase.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      deletedIds,
      message: `Produk "${targetId}" berhasil dihapus.`,
    });
  } catch (error) {
    console.error("API Error (DELETE):", error?.message || error);
    return NextResponse.json(
      { success: false, message: error?.message || "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}