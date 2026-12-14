// src/app/api/products/route.js
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { uploadFileToDrive } from '@/lib/googleDrive';

function generateBaseSlug(name) {
  return String(name || 'produk')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function generateAcronymId(name) {
  const words = String(name || 'prd')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'prd';
  return words.map((w) => w[0]).join('');
}

async function generateUniqueProductId(name) {
  const baseId = generateAcronymId(name);
  const { data, error } = await supabase
    .from('products')
    .select('id')
    .ilike('id', `${baseId}%`);

  if (error || !Array.isArray(data) || data.length === 0) {
    return baseId;
  }

  const existingIds = new Set(data.map((row) => String(row.id)));
  if (!existingIds.has(baseId)) {
    return baseId;
  }

  let counter = 2;
  while (existingIds.has(`${baseId}-${counter}`)) {
    counter += 1;
  }
  return `${baseId}-${counter}`;
}

function parseBooleanField(rawValue, fallback = false) {
  if (typeof rawValue === 'boolean') return rawValue;
  if (typeof rawValue === 'string') {
    const normalized = rawValue.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return fallback;
}

function parseNullableNumber(rawValue, fallback = null) {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return fallback;
  }
  const parsed = Number(String(rawValue).replace(/\D/g, ''));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeStringOrNull(rawValue) {
  if (rawValue === null || rawValue === undefined) return null;
  const trimmed = String(rawValue).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseVariantsInput(rawVariants) {
  if (!rawVariants) return [];
  if (Array.isArray(rawVariants)) return rawVariants;
  if (typeof rawVariants === 'string') {
    try {
      const parsed = JSON.parse(rawVariants);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function buildVariantPayload(productId, variant, index) {
  const isBestSeller = parseBooleanField(
    variant.is_best_seller ?? variant.isBestSeller,
    false
  );
  const bestSellerReason = normalizeStringOrNull(
    variant.best_seller_reason ?? variant.bestSellerReason
  );
  const isActive = parseBooleanField(
    variant.is_active ?? variant.isActive,
    true
  );

  return {
    id: variant.id ?? `${productId}-var-${Date.now()}-${index + 1}`,
    product_id: productId,
    name: String(variant.name || '').trim(),
    price: parseNullableNumber(variant.price, 0),
    stock: parseNullableNumber(variant.stock, 0),
    weight: normalizeStringOrNull(variant.weight) || '250 gram',
    origin: normalizeStringOrNull(variant.origin) || 'Banyuwangi',
    expired_date: normalizeStringOrNull(variant.expired_date),
    image_url: normalizeStringOrNull(variant.image_url) || '',
    description: normalizeStringOrNull(variant.description) || '',
    ingredients: normalizeStringOrNull(variant.ingredients) || '',
    key_features: normalizeStringOrNull(variant.key_features) || '',
    packaging_standard: normalizeStringOrNull(variant.packaging_standard) || '',
    is_popular: parseBooleanField(variant.is_popular, false),
    is_best_seller: isBestSeller,
    best_seller_reason: bestSellerReason,
    is_active: isActive,
  };
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, variants:variant_products(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error('Error GET /api/products:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data produk.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();

    const name = String(formData.get('name') || '').trim();
    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Nama produk wajib diisi.' },
        { status: 400 }
      );
    }

    const id = await generateUniqueProductId(name);
    const slug = `${generateBaseSlug(name)}-${id}`;
    const price = parseNullableNumber(formData.get('price'), 0);
    const category = normalizeStringOrNull(formData.get('category')) || 'Makanan';
    const weight = normalizeStringOrNull(formData.get('weight')) || '250 gram';
    const origin = normalizeStringOrNull(formData.get('origin')) || 'Banyuwangi';
    const expiredDate = normalizeStringOrNull(formData.get('expired_date'));
    const stock = parseNullableNumber(formData.get('stock'), 0);
    const isBestSeller = parseBooleanField(
      formData.get('is_best_seller') ?? formData.get('isBestSeller'),
      false
    );
    const badgeInput = normalizeStringOrNull(formData.get('badge'));
    const badge = badgeInput || (isBestSeller ? 'Best Seller' : null);
    const bestSellerReason = normalizeStringOrNull(
      formData.get('best_seller_reason') ?? formData.get('bestSellerReason')
    );
    const description = normalizeStringOrNull(formData.get('description')) || '';
    const ingredients = normalizeStringOrNull(formData.get('ingredients')) || '';
    const packagingStandard =
      normalizeStringOrNull(formData.get('packaging_standard')) || '';
    const keyFeatures = normalizeStringOrNull(formData.get('key_features')) || '';
    const isPopular = parseBooleanField(formData.get('is_popular'), false);
    const isActive = parseBooleanField(
      formData.get('is_active') ?? formData.get('isActive'),
      true
    );

    const imageFile = formData.get('image');
    let imageUrl = normalizeStringOrNull(formData.get('image_url')) || '';

    if (imageFile && typeof imageFile === 'object' && imageFile.size > 0) {
      imageUrl = await uploadFileToDrive(imageFile);
    }

    const productPayload = {
      id,
      name,
      slug,
      price,
      category,
      weight,
      origin,
      expired_date: expiredDate,
      stock,
      badge,
      is_best_seller: isBestSeller,
      best_seller_reason: bestSellerReason,
      description,
      long_description: description,
      ingredients,
      packaging_standard: packagingStandard,
      key_features: keyFeatures,
      is_popular: isPopular,
      is_active: isActive,
      image_url: imageUrl,
      images: imageUrl ? [imageUrl] : [],
    };

    const { data: insertedProduct, error: productError } = await supabase
      .from('products')
      .insert([productPayload])
      .select()
      .single();

    if (productError) throw productError;

    const rawVariants = parseVariantsInput(formData.get('variants'));
    const validVariants = rawVariants.filter(
      (v) => v && String(v.name || '').trim() !== ''
    );

    let insertedVariants = [];
    if (validVariants.length > 0) {
      const variantRows = validVariants.map((variant, idx) =>
        buildVariantPayload(id, variant, idx)
      );
      const { data: varData, error: varError } = await supabase
        .from('variant_products')
        .insert(variantRows)
        .select();

      if (varError) throw varError;
      insertedVariants = varData || [];
    }

    return NextResponse.json({
      success: true,
      message: 'Produk dan varian berhasil disimpan.',
      data: {
        ...insertedProduct,
        variants: insertedVariants,
      },
    });
  } catch (error) {
    console.error('Error POST /api/products:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menyimpan produk.' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const formData = await request.formData();

    const id = String(formData.get('id') || '').trim();
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID produk wajib disertakan.' },
        { status: 400 }
      );
    }

    const name = String(formData.get('name') || '').trim();
    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Nama produk wajib diisi.' },
        { status: 400 }
      );
    }

    const price = parseNullableNumber(formData.get('price'), 0);
    const category = normalizeStringOrNull(formData.get('category')) || 'Makanan';
    const weight = normalizeStringOrNull(formData.get('weight')) || '250 gram';
    const origin = normalizeStringOrNull(formData.get('origin')) || 'Banyuwangi';
    const hasExpiredDateField = formData.has('expired_date');
    const expiredDate = normalizeStringOrNull(formData.get('expired_date'));
    const stock = parseNullableNumber(formData.get('stock'), 0);
    const isBestSeller = parseBooleanField(
      formData.get('is_best_seller') ?? formData.get('isBestSeller'),
      false
    );
    const badgeInput = normalizeStringOrNull(formData.get('badge'));
    const badge = badgeInput || (isBestSeller ? 'Best Seller' : null);
    const bestSellerReason = normalizeStringOrNull(
      formData.get('best_seller_reason') ?? formData.get('bestSellerReason')
    );
    const description = normalizeStringOrNull(formData.get('description')) || '';
    const ingredients = normalizeStringOrNull(formData.get('ingredients')) || '';
    const packagingStandard =
      normalizeStringOrNull(formData.get('packaging_standard')) || '';
    const keyFeatures = normalizeStringOrNull(formData.get('key_features')) || '';
    const isPopular = parseBooleanField(formData.get('is_popular'), false);
    const isActive = parseBooleanField(
      formData.get('is_active') ?? formData.get('isActive'),
      true
    );

    const imageFile = formData.get('image');
    let imageUrl = normalizeStringOrNull(formData.get('image_url'));

    if (imageFile && typeof imageFile === 'object' && imageFile.size > 0) {
      imageUrl = await uploadFileToDrive(imageFile);
    }

    const productUpdatePayload = {
      name,
      price,
      category,
      weight,
      origin,
      ...(hasExpiredDateField ? { expired_date: expiredDate } : {}),
      stock,
      badge,
      is_best_seller: isBestSeller,
      best_seller_reason: bestSellerReason,
      description,
      long_description: description,
      ingredients,
      packaging_standard: packagingStandard,
      key_features: keyFeatures,
      is_popular: isPopular,
      is_active: isActive,
      ...(imageUrl !== null
        ? {
            image_url: imageUrl,
            images: imageUrl ? [imageUrl] : [],
          }
        : {}),
      updated_at: new Date().toISOString(),
    };

    const { data: updatedProduct, error: productError } = await supabase
      .from('products')
      .update(productUpdatePayload)
      .eq('id', id)
      .select()
      .single();

    if (productError) throw productError;

    const rawVariants = parseVariantsInput(formData.get('variants'));
    const validVariants = rawVariants.filter(
      (v) => v && String(v.name || '').trim() !== ''
    );

    const { data: existingVariants, error: existingErr } = await supabase
      .from('variant_products')
      .select('id')
      .eq('product_id', id);

    if (existingErr) throw existingErr;

    const keptVariantIds = new Set(
      validVariants
        .map((v) => v.id)
        .filter((vId) => vId !== undefined && vId !== null && String(vId) !== '')
        .map((vId) => String(vId))
    );

    const idsToDelete = (existingVariants || [])
      .map((row) => String(row.id))
      .filter((existingId) => !keptVariantIds.has(existingId));

    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('variant_products')
        .delete()
        .in('id', idsToDelete);

      if (deleteError) throw deleteError;
    }

    let finalVariants = [];
    if (validVariants.length > 0) {
      const variantRows = validVariants.map((variant, idx) =>
        buildVariantPayload(id, variant, idx)
      );

      const { data: upsertedVariants, error: upsertError } = await supabase
        .from('variant_products')
        .upsert(variantRows, { onConflict: 'id' })
        .select();

      if (upsertError) throw upsertError;
      finalVariants = upsertedVariants || [];
    }

    return NextResponse.json({
      success: true,
      message: 'Produk dan varian berhasil diperbarui.',
      data: {
        ...updatedProduct,
        variants: finalVariants,
      },
    });
  } catch (error) {
    console.error('Error PUT /api/products:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui produk.' },
      { status: 500 }
    );
  }
}