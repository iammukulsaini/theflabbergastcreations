# The Flabbergast Creations — Next.js Portfolio & Studio CMS

Modern Next.js 16 (App Router) clone and CMS for **The Flabbergast Creations** (photography portfolio of **Vishal Saini**, Jaipur, Rajasthan).

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript, static-first `"use cache"` + `cacheTag` on-demand revalidation)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, `next/image` (AVIF/WebP + blur placeholders)
- **Database & ORM:** Prisma ORM (SQLite for local dev, PostgreSQL-ready for production)
- **Authentication:** Auth.js v5 (`next-auth`) Credentials provider with `bcryptjs`
- **Forms & Validation:** `react-hook-form` + `zod`
- **Storage Bucket:** Provider-agnostic adapter supporting **Supabase Storage**, **AWS S3 / Cloudflare R2**, **Cloudinary**, and local `/public/uploads` fallback
- **Email:** Resend API (`RESEND_API_KEY`) for Contact Us submissions

---

## 1. Local Development Setup

```bash
npm install
cp .env.example .env
```

Update `.env` with your admin credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`) and a random `AUTH_SECRET`.

Push the Prisma schema and seed initial data (admin account, 6 categories, 7 wedding projects, 11 hero slides, 5 testimonials, 6 client logos, menu items, and studio settings):

```bash
npx prisma db push
npx prisma db seed
npm run dev
```

- Public site: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin/login`

---

## 2. Storage Bucket Configuration & Folder Hierarchy

Uploads in both `/admin` and the WordPress migration script automatically organize media into clean bucket folders:

- `home-page-media/branding/` — studio logo
- `home-page-media/hero/` — home hero slider photos
- `home-page-media/about/` — Vishal Saini portraits
- `home-page-media/testimonials/` — client avatars
- `home-page-media/logos/` — client brand logos
- `home-page-media/video/` — video section backdrop
- `<category-slug>/` — category cover images (e.g. `wedding/`)
- `<category-slug>/<project-slug>/` — project cover & gallery images (e.g. `wedding/manisha-himanshu/`)
- `pages/<page-slug>/` — custom page block images

### Option A: Supabase Storage (Recommended)
1. Create a **Public** bucket in your Supabase project (e.g. `flabbergast-media`).
2. Add to `.env`:
   ```env
   STORAGE_PROVIDER="supabase"
   SUPABASE_URL="https://your-project-ref.supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
   SUPABASE_STORAGE_BUCKET="flabbergast-media"
   ```

### Option B: AWS S3 / Cloudflare R2
Add to `.env`:
```env
STORAGE_PROVIDER="s3"
S3_BUCKET="your-bucket-name"
S3_REGION="ap-south-1"
S3_ACCESS_KEY_ID="your-access-key"
S3_SECRET_ACCESS_KEY="your-secret-key"
# Optional for Cloudflare R2 or custom CDN domain:
S3_ENDPOINT=""
S3_PUBLIC_BASE_URL=""
```

### Option C: Cloudinary
Add to `.env`:
```env
STORAGE_PROVIDER="cloudinary"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

---

## 3. WordPress Media Migration Script (Run After Creating Your Bucket)

Once your storage bucket is created and configured in `.env`, preview what will be migrated without modifying anything:

```bash
npm run media:migrate -- --dry-run
```

Then run the actual migration to download all `/wp-content/uploads/` assets, upload them into the organized folders in your bucket, and update your database URLs:

```bash
npm run media:migrate
```

---

## 4. Deploying to Vercel (with PostgreSQL)

1. Provision a PostgreSQL database (Supabase Postgres, Neon, or Vercel Postgres).
2. In `prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Push the schema and seed against your production `DATABASE_URL`:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
4. Set all environment variables from `.env.example` in your Vercel project settings (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_SITE_URL`, storage bucket env vars, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`).
5. Deploy via Vercel Git integration or `vercel --prod`.
