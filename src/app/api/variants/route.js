import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { uploadFileToDrive } from '@/lib/googleDrive';

function generateAcronymId(name, fallback = 'var') {
  const words = String(name || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return fallback;
  return words.map((w) => w[0]).join('');
}

async function generateUniqueVariantId(name) {
  const baseId = generateAcronymId(name, 'var');
  const { data, error } = await supabase
    .from('variant_products')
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

export async function POST(request) {
  try {
    const formData = await request.formData();

    const productId = formData.get('product_id');
    const rawId = String(formData.get('id') || '').trim();
    const name = String(formData.get('name') || '').trim();
    const price = formData.get('price');
    const stock = formData.get('stock');
    const expiredDate = formData.get('expired_date');
    const description = formData.get('description');

    const id =
      !rawId || rawId.includes('-var-') || /^var[_-]/i.test(rawId)
        ? await generateUniqueVariantId(name)
        : rawId;

    const imageFile = formData.get('image');
    let imageUrl = '';

    if (imageFile && typeof imageFile === 'object' && imageFile.size > 0) {
      imageUrl = await uploadFileToDrive(imageFile);
    }

    const { data, error } = await supabase
      .from('variant_products')
      .insert([
        {
          id,
          product_id: productId,
          name,
          price: price ? parseFloat(price) : null,
          stock: stock ? parseInt(stock, 10) : 0,
          expired_date: expiredDate ? String(expiredDate).trim() : null,
          description,
          image_url: imageUrl,
        },
      ])
      .select();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Varian berhasil ditambahkan & gambar masuk ke Google Drive!',
      data: data[0],
    });
  } catch (error) {
    console.error('Error API Variants:', error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}