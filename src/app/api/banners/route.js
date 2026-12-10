// src/app/api/banners/route.js
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { google } from "googleapis";
import { Readable } from "stream";

export const dynamic = "force-dynamic";

let cachedBannerFolderId = null;

function getDriveClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Konfigurasi Google OAuth (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, atau GOOGLE_REFRESH_TOKEN) belum lengkap."
    );
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  return google.drive({ version: "v3", auth: oauth2Client });
}

async function resolveBannerFolderId(drive) {
  if (cachedBannerFolderId) return cachedBannerFolderId;

  const parentFolderId = process.env.GOOGLE_FOLDER_ID?.trim();
  if (!parentFolderId) return undefined;

  try {
    const searchResponse = await drive.files.list({
      q: `name='banner' and mimeType='application/vnd.google-apps.folder' and '${parentFolderId}' in parents and trashed=false`,
      fields: "files(id)",
      pageSize: 1,
    });

    if (searchResponse.data.files && searchResponse.data.files.length > 0) {
      cachedBannerFolderId = searchResponse.data.files[0].id;
      return cachedBannerFolderId;
    }

    const createFolderResponse = await drive.files.create({
      requestBody: {
        name: "banner",
        mimeType: "application/vnd.google-apps.folder",
        parents: [parentFolderId],
      },
      fields: "id",
    });

    cachedBannerFolderId = createFolderResponse.data.id;
    return cachedBannerFolderId;
  } catch (folderError) {
    console.error("Gagal membuat/mencari folder banner:", folderError);
    return parentFolderId;
  }
}

async function uploadBannerToDrive(buffer, fileName, mimeType) {
  const drive = getDriveClient();
  const bannerFolderId = await resolveBannerFolderId(drive);

  const stream = Readable.from(buffer);
  const safeFileName = (fileName || "banner.jpg").replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );

  const response = await drive.files.create({
    requestBody: {
      name: `banner-${Date.now()}-${safeFileName}`,
      ...(bannerFolderId ? { parents: [bannerFolderId] } : {}),
    },
    media: {
      mimeType: mimeType || "image/jpeg",
      body: stream,
    },
    fields: "id",
  });

  const fileId = response.data.id;
  if (!fileId) {
    throw new Error("Gagal mendapatkan ID file dari Google Drive.");
  }

  // Set izin publik di latar belakang tanpa menahan response simpan
  drive.permissions
    .create({
      fileId,
      requestBody: { role: "reader", type: "anyone" },
    })
    .catch((e) => console.warn("Info permission Drive:", e?.message));

  // Gunakan proxy internal /api/images/[id] agar gambar selalu akurat dan anti-blokir
  return `/api/images/${fileId}`;
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("store_banners")
      .select("*")
      .order("banner_number", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("imageFile");
    const parsedNumber = parseInt(
      String(formData.get("banner_number") ?? "1"),
      10
    );
    const banner_number = Number.isNaN(parsedNumber) ? 1 : parsedNumber;
    const title = String(formData.get("title") || "Banner Promosi");

    let image_url = "";
    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      image_url = await uploadBannerToDrive(
        buffer,
        imageFile.name,
        imageFile.type
      );
    }

    const { data, error } = await supabase
      .from("store_banners")
      .insert([{ title, description: "EMPTY", image_url, banner_number }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Banner berhasil disimpan!",
      data,
    });
  } catch (error) {
    console.error("POST Error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const formData = await request.formData();
    const id = formData.get("id");
    const imageFile = formData.get("imageFile");
    const parsedNumber = parseInt(
      String(formData.get("banner_number") ?? "1"),
      10
    );
    const banner_number = Number.isNaN(parsedNumber) ? 1 : parsedNumber;
    const title = formData.get("title");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "ID Banner tidak ditemukan" },
        { status: 400 }
      );
    }

    const { data: existingBanner, error: fetchError } = await supabase
      .from("store_banners")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError) throw fetchError;

    let image_url = existingBanner.image_url;

    if (imageFile && typeof imageFile === "object" && imageFile.size > 0) {
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      image_url = await uploadBannerToDrive(
        buffer,
        imageFile.name,
        imageFile.type
      );
    }

    const { data, error } = await supabase
      .from("store_banners")
      .update({
        title: title ? String(title) : existingBanner.title,
        banner_number,
        image_url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Banner berhasil diperbarui!",
      data,
    });
  } catch (error) {
    console.error("PUT Error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "ID Banner tidak ditemukan" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("store_banners").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Banner berhasil dihapus",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}