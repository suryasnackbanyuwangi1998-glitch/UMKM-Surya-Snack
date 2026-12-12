// src/lib/googleDrive.js
import { google } from "googleapis";
import { Readable } from "stream";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN?.trim(),
});

const drive = google.drive({ version: "v3", auth: oauth2Client });

function escapeDriveQueryValue(value = "") {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

async function resolveTargetFolderId(folderName = "") {
  const baseFolderId = process.env.GOOGLE_FOLDER_ID?.trim() || "";
  const cleanSubfolder = String(folderName || "").trim();

  if (!cleanSubfolder) {
    return baseFolderId || undefined;
  }

  const escapedName = escapeDriveQueryValue(cleanSubfolder);
  const parentClause = baseFolderId
    ? `'${escapeDriveQueryValue(baseFolderId)}' in parents and `
    : "";

  const searchRes = await drive.files.list({
    q: `${parentClause}name = '${escapedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
    spaces: "drive",
    pageSize: 1,
  });

  const existingFolderId = searchRes.data.files?.[0]?.id;
  if (existingFolderId) {
    return existingFolderId;
  }

  const createRes = await drive.files.create({
    requestBody: {
      name: cleanSubfolder,
      mimeType: "application/vnd.google-apps.folder",
      parents: baseFolderId ? [baseFolderId] : undefined,
    },
    fields: "id",
  });

  return createRes.data.id || baseFolderId || undefined;
}

export async function uploadFileToDrive(
  fileBuffer,
  fileName,
  mimeType,
  folderName = ""
) {
  try {
    const bufferStream = Readable.from(fileBuffer);
    const targetFolderId = await resolveTargetFolderId(folderName);

    const response = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: targetFolderId ? [targetFolderId] : undefined,
      },
      media: {
        mimeType: mimeType || "image/jpeg",
        body: bufferStream,
      },
      fields: "id",
    });

    const fileId = response.data.id;
    if (!fileId) {
      throw new Error("ID file tidak dikembalikan oleh Google Drive");
    }

    return `/api/images/${fileId}`;
  } catch (error) {
    console.error("Gagal upload ke Google Drive:", error);
    throw new Error("Gagal mengunggah ke Google Drive: " + error.message);
  }
}