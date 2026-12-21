import { NextResponse, connection } from "next/server";
import { stat } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { resolveStorageProvider } from "@/lib/storage";

type MediaSource =
  | "wordpress"
  | "local"
  | "r2"
  | "supabase"
  | "cloudinary"
  | "s3"
  | "external";

interface SourceBucket {
  count: number;
  measuredCount: number;
  bytes: number;
}

interface ProbeResult {
  url: string;
  source: MediaSource;
  bytes: number | null;
}

const HEAD_TIMEOUT_MS = 5000;
const CONCURRENCY = 10;

function classifySource(url: string): MediaSource {
  if (url.startsWith("/")) return "local";
  if (url.includes("/wp-content/uploads/")) return "wordpress";

  const publicBase = process.env.S3_PUBLIC_BASE_URL?.trim().replace(/\/$/, "");
  if (url.includes(".r2.dev") || (publicBase && url.startsWith(publicBase))) {
    return "r2";
  }
  if (url.includes(".supabase.co/storage/")) return "supabase";
  if (url.includes("res.cloudinary.com")) return "cloudinary";
  if (url.includes(".amazonaws.com")) return "s3";
  return "external";
}

function addIfPresent(list: string[], value: string | null | undefined) {
  const trimmed = value?.trim();
  if (trimmed) list.push(trimmed);
}

function extractPageBlockUrls(type: string, rawData: string): string[] {
  try {
    const data = JSON.parse(rawData) as Record<string, unknown>;
    const urls: string[] = [];

    if (type === "image" && typeof data.url === "string") {
      addIfPresent(urls, data.url);
    } else if (type === "two-column" && typeof data.rightImageUrl === "string") {
      addIfPresent(urls, data.rightImageUrl);
    } else if (type === "gallery" && Array.isArray(data.images)) {
      for (const item of data.images) {
        if (item && typeof item === "object" && "url" in item && typeof item.url === "string") {
          addIfPresent(urls, item.url);
        }
      }
    }

    return urls;
  } catch {
    return [];
  }
}

async function collectAllImageUrls(): Promise<string[]> {
  const [settings, slides, testimonials, logos, categories, projects, projectImages, blocks] =
    await Promise.all([
      prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: {
          logoUrl: true,
          aboutPortraitUrl: true,
          aboutSecondaryPortraitUrl: true,
          videoCoverUrl: true,
        },
      }),
      prisma.heroSlide.findMany({ select: { imageUrl: true } }),
      prisma.testimonial.findMany({ select: { avatarUrl: true } }),
      prisma.clientLogo.findMany({ select: { logoUrl: true } }),
      prisma.category.findMany({ select: { coverImage: true } }),
      prisma.project.findMany({ select: { coverImage: true } }),
      prisma.projectImage.findMany({ select: { url: true } }),
      prisma.pageBlock.findMany({ select: { type: true, data: true } }),
    ]);

  const urls: string[] = [];
  if (settings) {
    addIfPresent(urls, settings.logoUrl);
    addIfPresent(urls, settings.aboutPortraitUrl);
    addIfPresent(urls, settings.aboutSecondaryPortraitUrl);
    addIfPresent(urls, settings.videoCoverUrl);
  }
  for (const s of slides) addIfPresent(urls, s.imageUrl);
  for (const t of testimonials) addIfPresent(urls, t.avatarUrl);
  for (const l of logos) addIfPresent(urls, l.logoUrl);
  for (const c of categories) addIfPresent(urls, c.coverImage);
  for (const p of projects) addIfPresent(urls, p.coverImage);
  for (const img of projectImages) addIfPresent(urls, img.url);
  for (const block of blocks) {
    urls.push(...extractPageBlockUrls(block.type, block.data));
  }

  return urls;
}

async function measureLocalBytes(publicRelativePath: string): Promise<number | null> {
  const cleanPath = publicRelativePath.split(/[?#]/)[0].replace(/^\/+/, "");
  const publicRoot = path.resolve(process.cwd(), "public");
  const resolved = path.resolve(publicRoot, cleanPath);
  if (!resolved.startsWith(publicRoot + path.sep)) return null;

  try {
    const info = await stat(resolved);
    return info.isFile() ? info.size : null;
  } catch {
    return null;
  }
}

async function measureRemoteBytes(url: string): Promise<number | null> {
  const normalized = url.startsWith("//") ? `https:${url}` : url;
  if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
    return null;
  }

  try {
    const res = await fetch(normalized, {
      method: "HEAD",
      signal: AbortSignal.timeout(HEAD_TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const length = Number(res.headers.get("content-length") || "");
    return Number.isFinite(length) && length >= 0 ? length : null;
  } catch {
    return null;
  }
}

async function probeUrl(url: string): Promise<ProbeResult> {
  const source = classifySource(url);
  const bytes =
    source === "local" ? await measureLocalBytes(url) : await measureRemoteBytes(url);
  return { url, source, bytes };
}

async function probeInBatches(urls: string[]): Promise<ProbeResult[]> {
  const results: ProbeResult[] = [];
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    const batch = urls.slice(i, i + CONCURRENCY);
    results.push(...(await Promise.all(batch.map(probeUrl))));
  }
  return results;
}

function roundMb(bytes: number): number {
  return Number((bytes / (1024 * 1024)).toFixed(2));
}

/**
 * Computes total image count and byte size across all CMS/portfolio records.
 * Requires an authenticated admin session.
 */
export async function GET() {
  await connection();

  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allUrls = await collectAllImageUrls();
  const uniqueUrls = Array.from(new Set(allUrls));
  const probed = await probeInBatches(uniqueUrls);

  let totalBytes = 0;
  let measuredCount = 0;
  const unmeasuredUrls: string[] = [];
  const bySource: Partial<Record<MediaSource, SourceBucket>> = {};

  for (const item of probed) {
    const bucket = (bySource[item.source] ??= {
      count: 0,
      measuredCount: 0,
      bytes: 0,
    });
    bucket.count += 1;

    if (item.bytes !== null) {
      totalBytes += item.bytes;
      measuredCount += 1;
      bucket.measuredCount += 1;
      bucket.bytes += item.bytes;
    } else {
      unmeasuredUrls.push(item.url);
    }
  }

  const formattedSources = Object.fromEntries(
    Object.entries(bySource).map(([source, bucket]) => [
      source,
      {
        ...bucket,
        mb: roundMb(bucket.bytes),
      },
    ])
  );

  return NextResponse.json(
    {
      activeStorageProvider: resolveStorageProvider(),
      totalReferences: allUrls.length,
      uniqueUrls: uniqueUrls.length,
      measuredCount,
      unmeasuredCount: unmeasuredUrls.length,
      totalBytes,
      totalMB: roundMb(totalBytes),
      totalGB: Number((totalBytes / (1024 * 1024 * 1024)).toFixed(3)),
      bySource: formattedSources,
      unmeasuredUrls,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
