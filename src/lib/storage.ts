import { v2 as cloudinary } from "cloudinary";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export type StorageProvider = "supabase" | "s3" | "cloudinary" | "local";

export interface UploadResult {
  url: string;
  key: string;
  width?: number;
  height?: number;
  storage: StorageProvider;
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      process.env.SUPABASE_STORAGE_BUCKET?.trim()
  );
}

function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET?.trim() &&
      process.env.S3_ACCESS_KEY_ID?.trim() &&
      process.env.S3_SECRET_ACCESS_KEY?.trim()
  );
}

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function resolveStorageProvider(): StorageProvider {
  const explicit = process.env.STORAGE_PROVIDER?.trim().toLowerCase();
  if (explicit === "supabase" && isSupabaseConfigured()) return "supabase";
  if (explicit === "s3" && isS3Configured()) return "s3";
  if (explicit === "cloudinary" && isCloudinaryConfigured()) return "cloudinary";
  if (explicit === "local") return "local";

  if (isSupabaseConfigured()) return "supabase";
  if (isS3Configured()) return "s3";
  if (isCloudinaryConfigured()) return "cloudinary";
  return "local";
}

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase() || ".webp";
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "image"}${ext}`;
}

function sanitizeFolder(folder: string): string {
  const clean = folder
    .split("/")
    .map((seg) =>
      seg
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
    )
    .filter((seg) => seg.length > 0 && seg !== "." && seg !== "..")
    .join("/");
  return clean || "portfolio";
}

function inferMimeType(filename: string, provided?: string): string {
  if (provided && provided.startsWith("image/")) return provided;
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".webp") return "image/webp";
  if (ext === ".png") return "image/png";
  if (ext === ".avif") return "image/avif";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

async function uploadToSupabase(
  buffer: Buffer,
  objectKey: string,
  contentType: string
): Promise<UploadResult> {
  const baseUrl = process.env.SUPABASE_URL!.trim().replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET!.trim();

  const encodedPath = objectKey
    .split("/")
    .map((p) => encodeURIComponent(p))
    .join("/");

  const res = await fetch(
    `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": contentType,
        "x-upsert": "true",
        "Cache-Control": "31536000",
      },
      body: new Uint8Array(buffer),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
  }

  const publicUrl = `${baseUrl}/storage/v1/object/public/${encodeURIComponent(
    bucket
  )}/${encodedPath}`;

  return {
    url: publicUrl,
    key: objectKey,
    storage: "supabase",
  };
}

async function uploadToS3(
  buffer: Buffer,
  objectKey: string,
  contentType: string
): Promise<UploadResult> {
  const bucket = process.env.S3_BUCKET!.trim();
  const region = process.env.S3_REGION?.trim() || "ap-south-1";
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  const publicBase = process.env.S3_PUBLIC_BASE_URL?.trim()?.replace(/\/$/, "");

  const client = new S3Client({
    region,
    ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!.trim(),
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!.trim(),
    },
  });

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const url = publicBase
    ? `${publicBase}/${objectKey}`
    : `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;

  return {
    url,
    key: objectKey,
    storage: "s3",
  };
}

async function uploadToCloudinary(
  buffer: Buffer,
  folderPath: string,
  publicIdBase: string
): Promise<UploadResult> {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const result = await new Promise<{
    secure_url: string;
    public_id: string;
    width?: number;
    height?: number;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folderPath,
        public_id: publicIdBase,
        overwrite: true,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (err, res) => {
        if (err || !res) {
          reject(err || new Error("Cloudinary upload failed"));
          return;
        }
        resolve(res);
      }
    );
    stream.end(buffer);
  });

  return {
    url: result.secure_url,
    key: result.public_id,
    width: result.width,
    height: result.height,
    storage: "cloudinary",
  };
}

export async function uploadImageBuffer(
  buffer: Buffer,
  originalName: string,
  folder = "portfolio",
  mimeType?: string,
  options?: { preserveFilename?: boolean }
): Promise<UploadResult> {
  const provider = resolveStorageProvider();
  const cleanFolder = sanitizeFolder(folder);
  const safeName = sanitizeFilename(originalName);
  const uniquePrefix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const finalFilename = options?.preserveFilename
    ? safeName
    : `${uniquePrefix}-${safeName}`;
  const objectKey = `${cleanFolder}/${finalFilename}`;
  const contentType = inferMimeType(safeName, mimeType);

  if (provider === "supabase") {
    return uploadToSupabase(buffer, objectKey, contentType);
  }

  if (provider === "s3") {
    return uploadToS3(buffer, objectKey, contentType);
  }

  if (provider === "cloudinary") {
    const publicIdBase = path.basename(finalFilename, path.extname(finalFilename));
    return uploadToCloudinary(buffer, cleanFolder, publicIdBase);
  }

  // Local fallback into /public/uploads/<folder>/<filename>
  const uploadDir = path.join(process.cwd(), "public", "uploads", cleanFolder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, finalFilename), buffer);

  return {
    url: `/uploads/${objectKey}`,
    key: objectKey,
    storage: "local",
  };
}
