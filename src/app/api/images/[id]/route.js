import { NextResponse } from 'next/server';
import { google } from 'googleapis';

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN?.trim(),
});

const drive = google.drive({ version: 'v3', auth: oauth2Client });

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return new NextResponse('Image ID is required', { status: 400 });
    }

    const fileMeta = await drive.files.get({
      fileId: id,
      fields: 'mimeType',
      supportsAllDrives: true,
    });

    const mimeType = fileMeta.data.mimeType || 'image/jpeg';

    const response = await drive.files.get(
      {
        fileId: id,
        alt: 'media',
        supportsAllDrives: true,
      },
      { responseType: 'stream' }
    );

    const readableStream = new ReadableStream({
      start(controller) {
        response.data.on('data', (chunk) => controller.enqueue(chunk));
        response.data.on('end', () => controller.close());
        response.data.on('error', (err) => {
          console.error('Stream error Google Drive:', err);
          controller.error(err);
        });
      },
      cancel() {
        response.data.destroy();
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Gagal mengambil gambar dari Google Drive:', error);
    return new Response('Image not found', { status: 404 });
  }
}