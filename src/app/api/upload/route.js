// src/app/api/upload/route.js
import { NextResponse } from 'next/server';
import { uploadFileToDrive } from '@/lib/googleDrive';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function sanitizeFileName(rawName) {
  const base = String(rawName || 'image.jpg').trim();
  return base.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') || formData.get('imageFile');
    const folderName =
      formData.get('folder') ||
      formData.get('section') ||
      'pengaturan';

    if (!file || typeof file !== 'object' || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json(
        { success: false, error: 'File tidak ditemukan.' },
        { status: 400 }
      );
    }

    if (file.type && !file.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, error: 'Hanya file gambar yang diperbolehkan.' },
        { status: 400 }
      );
    }

    if (typeof file.size === 'number' && file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Ukuran file maksimal 5 MB.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length === 0) {
      return NextResponse.json(
        { success: false, error: 'File gambar kosong.' },
        { status: 400 }
      );
    }

    const safeFolder =
      String(folderName || 'pengaturan')
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '') || 'pengaturan';

    const cleanOriginalName = sanitizeFileName(file.name);
    const fileName = `${safeFolder}-${Date.now()}-${cleanOriginalName}`;

    const imageUrl = await uploadFileToDrive(
      buffer,
      fileName,
      file.type || 'image/jpeg',
      safeFolder
    );

    if (!imageUrl) {
      throw new Error('Gagal mendapatkan URL dari Google Drive.');
    }

    return NextResponse.json({
      success: true,
      imageUrl,
      folder: safeFolder,
    });
  } catch (error) {
    console.error('Error Google Drive Upload:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Gagal mengunggah ke Google Drive.',
      },
      { status: 500 }
    );
  }
}