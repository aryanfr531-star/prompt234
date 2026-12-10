// Validates and saves uploaded item photos locally inside /public/uploads.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB limit

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export interface SavedUpload {
  publicUrl: string;
  diskPath: string;
  mimeType: string;
}

export async function saveUploadedImage(
  file: File
): Promise<SavedUpload> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error(
      "Unsupported image type. Please upload a JPG, PNG, or WebP photo."
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error("Image must be between 1 byte and 5 MB.");
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });

  const fileName = `user-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const diskPath = path.join(uploadsDir, fileName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  fs.writeFileSync(diskPath, buffer);

  return {
    publicUrl: `/uploads/${fileName}`,
    diskPath,
    mimeType: file.type,
  };
}
