import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllDynamicSlugs,
  getCategoryBySlug,
  getPageBySlug,
} from "@/lib/public-data";
import { BlurImage } from "@/components/common/BlurImage";
import { PageTitleBanner } from "@/components/common/PageTitleBanner";
import { PageBlockRenderer } from "@/components/pages/PageBlockRenderer";

export async function generateStaticParams() {
  const slugs = await getAllDynamicSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const category = await getCategoryBySlug(slug);
  if (category) {
    return {
      title: category.name,
      description:
        category.description ||
        `${category.name} photography portfolio by The Flabbergast Creations.`,
      openGraph: category.coverImage
        ? { images: [{ url: category.coverImage }] }
        : undefined,
    };
  }

  const page = await getPageBySlug(slug);
  if (page && page.published) {
    return {
      title: page.seoTitle || page.title,
      description: page.seoDescription || undefined,
    };
  }

  return { title: "Not Found" };
}

async function SlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. Category Portfolio Page
  const category = await getCategoryBySlug(slug);
  if (category) {
    return (
      <div className="bg-[#f7f5f1]">
        <PageTitleBanner title={category.name} />

        {category.projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-3">
            {category.projects.map((project) => (
              <Link
                key={project.id}
                href={`/portfolio/${project.slug}`}
                className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#dfddd7]"
              >
                {project.coverImage ? (
                  <BlurImage
                    src={project.coverImage}
                    alt={project.coverAlt || project.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33.33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-[#dfddd7]" />
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 md:hidden">
                  <h2 className="font-display text-2xl font-normal text-white">
                    {project.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/80">{category.name}</p>
                </div>
                <div className="hidden md:flex absolute inset-0 flex-col items-center justify-center bg-[#100f17]/0 p-6 opacity-0 transition-all duration-300 group-hover:bg-[#100f17]/85 group-hover:opacity-100">
                  <h2 className="font-display text-3xl font-normal text-white text-center">
                    {project.title}
                  </h2>
                  <p className="mt-2 text-sm text-white/80">{category.name}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-[1300px] px-6 py-16 md:px-10">
            <div className="border border-[#dfddd7] bg-white p-12 text-center">
              <p className="font-display text-3xl text-[#100f17]">
                Stories Coming Soon
              </p>
              <p className="mt-2 text-sm text-[#7d7d84]">
                New projects in {category.name} are being curated. Reach out to
                Vishal Saini for private portfolio samples or shoot inquiries.
              </p>
              <Link
                href="/contact-us"
                className="mt-6 inline-block bg-[#c1994f] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#ab843d]"
              >
                Request Portfolio Samples
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. Custom Page
  const page = await getPageBySlug(slug);
  if (page && page.published) {
    return (
      <article className="bg-[#f7f5f1] pb-24">
        <PageTitleBanner title={page.title} />
        <div className="mx-auto max-w-[1300px] px-6 pt-8 md:px-10">
          <PageBlockRenderer blocks={page.blocks} />
        </div>
      </article>
    );
  }

  notFound();
}

function SlugShellFallback() {
  return (
    <div className="bg-[#f7f5f1] px-6 pb-16 pt-2 md:px-10">
      <div className="mx-auto h-40 max-w-[1300px] animate-pulse bg-[#dfddd7]" />
      <div className="mx-auto mt-10 grid max-w-[1300px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="aspect-[4/3] animate-pulse bg-[#efece6]" />
        <div className="aspect-[4/3] animate-pulse bg-[#efece6]" />
        <div className="aspect-[4/3] animate-pulse bg-[#efece6]" />
      </div>
    </div>
  );
}

export default function DynamicCategoryOrCustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<SlugShellFallback />}>
      <SlugContent params={params} />
    </Suspense>
  );
}
