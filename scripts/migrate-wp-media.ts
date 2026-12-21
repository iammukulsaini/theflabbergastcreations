import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { resolveStorageProvider, uploadImageBuffer } from "../src/lib/storage";

if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile();
  } catch {
    // .env may already be loaded
  }
}

const prisma = new PrismaClient();
const DRY_RUN = process.argv.includes("--dry-run");

function isWpUrl(url: string | null | undefined): url is string {
  return Boolean(url && url.includes("/wp-content/uploads/"));
}

function filenameFromUrl(url: string): string {
  try {
    const parsed = new URL(url.startsWith("//") ? `https:${url}` : url);
    const base = path.basename(parsed.pathname);
    return base || "image.webp";
  } catch {
    return "image.webp";
  }
}

function normalizeFetchUrl(url: string): string {
  return url.startsWith("//") ? `https:${url}` : url;
}

const uploadedCache = new Map<string, string>();

async function migrateUrl(
  sourceUrl: string,
  targetFolder: string
): Promise<string> {
  const cacheKey = `${targetFolder}::${sourceUrl}`;
  const cached = uploadedCache.get(cacheKey);
  if (cached) return cached;

  const filename = filenameFromUrl(sourceUrl);

  if (DRY_RUN) {
    const simulated = `[dry-run] -> ${targetFolder}/${filename}`;
    console.log(`  [DRY RUN] ${sourceUrl} -> ${targetFolder}/${filename}`);
    uploadedCache.set(cacheKey, simulated);
    return simulated;
  }

  const fetchUrl = normalizeFetchUrl(sourceUrl);
  const res = await fetch(fetchUrl);
  if (!res.ok) {
    throw new Error(`Failed downloading ${fetchUrl} (HTTP ${res.status})`);
  }

  const contentType = res.headers.get("content-type") || undefined;
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const uploaded = await uploadImageBuffer(
    buffer,
    filename,
    targetFolder,
    contentType,
    { preserveFilename: true }
  );

  console.log(
    `  [UPLOADED:${uploaded.storage}] ${targetFolder}/${filename} -> ${uploaded.url}`
  );
  uploadedCache.set(cacheKey, uploaded.url);
  return uploaded.url;
}

async function main() {
  const provider = resolveStorageProvider();
  console.log(
    `\nStarting WordPress media migration (provider=${provider}, dryRun=${DRY_RUN})...\n`
  );

  if (!DRY_RUN && provider === "local") {
    console.warn(
      "WARNING: No remote bucket env vars detected; uploading to local /public/uploads fallback.\n"
    );
  }

  let migratedCount = 0;

  // 1. Home Page & Studio Settings Media -> home-page-media/<section>
  const setting = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  if (setting) {
    const updates: Record<string, string> = {};
    const fields: Array<{
      key:
        | "logoUrl"
        | "aboutPortraitUrl"
        | "aboutSecondaryPortraitUrl"
        | "videoCoverUrl";
      folder: string;
    }> = [
      { key: "logoUrl", folder: "home-page-media/branding" },
      { key: "aboutPortraitUrl", folder: "home-page-media/about" },
      { key: "aboutSecondaryPortraitUrl", folder: "home-page-media/about" },
      { key: "videoCoverUrl", folder: "home-page-media/video" },
    ];

    for (const f of fields) {
      const val = setting[f.key];
      if (isWpUrl(val)) {
        const nextUrl = await migrateUrl(val, f.folder);
        if (!DRY_RUN) updates[f.key] = nextUrl;
        migratedCount++;
      }
    }

    if (!DRY_RUN && Object.keys(updates).length > 0) {
      await prisma.siteSetting.update({
        where: { id: "default" },
        data: updates,
      });
    }
  }

  // 2. Hero Slides -> home-page-media/hero
  const slides = await prisma.heroSlide.findMany();
  for (const slide of slides) {
    if (isWpUrl(slide.imageUrl)) {
      const nextUrl = await migrateUrl(slide.imageUrl, "home-page-media/hero");
      if (!DRY_RUN) {
        await prisma.heroSlide.update({
          where: { id: slide.id },
          data: { imageUrl: nextUrl },
        });
      }
      migratedCount++;
    }
  }

  // 3. Testimonials -> home-page-media/testimonials
  const testimonials = await prisma.testimonial.findMany();
  for (const t of testimonials) {
    if (isWpUrl(t.avatarUrl)) {
      const nextUrl = await migrateUrl(
        t.avatarUrl,
        "home-page-media/testimonials"
      );
      if (!DRY_RUN) {
        await prisma.testimonial.update({
          where: { id: t.id },
          data: { avatarUrl: nextUrl },
        });
      }
      migratedCount++;
    }
  }

  // 4. Client Logos -> home-page-media/logos
  const logos = await prisma.clientLogo.findMany();
  for (const logo of logos) {
    if (isWpUrl(logo.logoUrl)) {
      const nextUrl = await migrateUrl(logo.logoUrl, "home-page-media/logos");
      if (!DRY_RUN) {
        await prisma.clientLogo.update({
          where: { id: logo.id },
          data: { logoUrl: nextUrl },
        });
      }
      migratedCount++;
    }
  }

  // 5. Categories -> <category.slug>/
  const categories = await prisma.category.findMany({
    include: {
      projects: {
        include: { images: true },
      },
    },
  });

  for (const category of categories) {
    if (isWpUrl(category.coverImage)) {
      const nextUrl = await migrateUrl(category.coverImage, category.slug);
      if (!DRY_RUN) {
        await prisma.category.update({
          where: { id: category.id },
          data: { coverImage: nextUrl },
        });
      }
      migratedCount++;
    }

    // 6. Projects & ProjectImages -> <category.slug>/<project.slug>/
    for (const project of category.projects) {
      const projectFolder = `${category.slug}/${project.slug}`;

      if (isWpUrl(project.coverImage)) {
        const nextUrl = await migrateUrl(project.coverImage, projectFolder);
        if (!DRY_RUN) {
          await prisma.project.update({
            where: { id: project.id },
            data: { coverImage: nextUrl },
          });
        }
        migratedCount++;
      }

      for (const img of project.images) {
        if (isWpUrl(img.url)) {
          const nextUrl = await migrateUrl(img.url, projectFolder);
          if (!DRY_RUN) {
            await prisma.projectImage.update({
              where: { id: img.id },
              data: { url: nextUrl },
            });
          }
          migratedCount++;
        }
      }
    }
  }

  // 7. Custom Page Blocks -> pages/<page.slug>/
  const pages = await prisma.page.findMany({ include: { blocks: true } });
  for (const page of pages) {
    const pageFolder = `pages/${page.slug}`;
    for (const block of page.blocks) {
      try {
        const data = JSON.parse(block.data) as Record<string, unknown>;
        let changed = false;

        if (block.type === "image" && typeof data.url === "string" && isWpUrl(data.url)) {
          data.url = await migrateUrl(data.url, pageFolder);
          changed = true;
          migratedCount++;
        }

        if (
          block.type === "two-column" &&
          typeof data.rightImageUrl === "string" &&
          isWpUrl(data.rightImageUrl)
        ) {
          data.rightImageUrl = await migrateUrl(data.rightImageUrl, pageFolder);
          changed = true;
          migratedCount++;
        }

        if (block.type === "gallery" && Array.isArray(data.images)) {
          for (const item of data.images as Array<{ url?: string }>) {
            if (item.url && isWpUrl(item.url)) {
              item.url = await migrateUrl(item.url, pageFolder);
              changed = true;
              migratedCount++;
            }
          }
        }

        if (!DRY_RUN && changed) {
          await prisma.pageBlock.update({
            where: { id: block.id },
            data: { data: JSON.stringify(data) },
          });
        }
      } catch {
        // skip invalid JSON blocks
      }
    }
  }

  console.log(
    `\nMigration ${DRY_RUN ? "preview" : "run"} finished. Processed ${migratedCount} WordPress image reference(s).\n`
  );
}

main()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
