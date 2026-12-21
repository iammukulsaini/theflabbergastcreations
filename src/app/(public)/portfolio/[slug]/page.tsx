import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getAdjacentProjects,
  getAllProjectSlugs,
  getProjectBySlug,
} from "@/lib/public-data";
import { PageTitleBanner } from "@/components/common/PageTitleBanner";
import { ProjectGalleryLightbox } from "@/components/portfolio/ProjectGalleryLightbox";
import { ProjectShareBar } from "@/components/portfolio/ProjectShareBar";
import { JsonLd } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !project.published) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description:
      project.description ||
      `${project.title} — ${project.category.name} project by The Flabbergast Creations.`,
    openGraph: project.coverImage
      ? { images: [{ url: project.coverImage }] }
      : undefined,
  };
}

async function ProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project || !project.published) {
    notFound();
  }

  const { prev, next } = await getAdjacentProjects(
    project.id,
    project.categoryId
  );

  const galleryImages =
    project.coverImage &&
    !project.images.some((img) => img.url === project.coverImage)
      ? [
          {
            id: "cover",
            url: project.coverImage,
            alt: project.coverAlt || project.title,
            caption: "",
          },
          ...project.images,
        ]
      : project.images;

  const metaFields = [
    { label: "Client", value: project.client || project.title },
    { label: "Art", value: project.art || project.category.name },
    { label: "Tech", value: project.tech || "Digital Photography" },
    { label: "Date", value: project.projectDate || "Studio Archive" },
  ];

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://theflabbergastcreations.com"
  ).replace(/\/$/, "");

  return (
    <article className="bg-[#f7f5f1] pb-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Portfolio",
              item: `${siteUrl}/portfolios`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: project.category.name,
              item: `${siteUrl}/${project.category.slug}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: project.title,
              item: `${siteUrl}/portfolio/${project.slug}`,
            },
          ],
        }}
      />
      <PageTitleBanner title={project.title} />

      <div className="mx-auto max-w-[1300px] px-6 pt-6 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column (~62%): Description + Full-width Stacked Gallery */}
          <div className="order-2 lg:order-1 lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <Link
                href={`/${project.category.slug}`}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#c1994f] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{project.category.name}</span>
              </Link>
              <h2 className="font-display text-3xl text-[#100f17]">
                Creative portfolio
              </h2>
              {project.description && (
                <p className="text-[16px] leading-[1.65] text-[#7d7d84]">
                  {project.description}
                </p>
              )}
            </div>

            <ProjectGalleryLightbox
              images={galleryImages}
              projectTitle={project.title}
            />
          </div>

          {/* Right Column (~38%): Sticky Meta + Share */}
          <aside className="order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-10 space-y-8 border-b border-[#dfddd7] pb-8 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-12 lg:pt-2">
            <dl className="divide-y divide-[#dfddd7] border-y border-[#dfddd7]">
              {metaFields.map((item) => (
                <div
                  key={item.label}
                  className="flex items-baseline justify-between gap-6 py-4"
                >
                  <dt className="font-display text-lg text-[#100f17]">
                    {item.label}
                  </dt>
                  <dd className="text-right text-sm text-[#7d7d84]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <ProjectShareBar title={project.title} slug={project.slug} />

            {(prev || next) && (
              <div className="grid gap-4 border-t border-[#dfddd7] pt-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {prev && (
                  <Link
                    href={`/portfolio/${prev.slug}`}
                    className="group flex items-center gap-3 border border-[#dfddd7] bg-white p-4 transition-colors hover:border-[#100f17]"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0 text-[#c1994f]" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#7d7d84]">
                        Previous
                      </p>
                      <p className="truncate font-display text-lg text-[#100f17] group-hover:text-[#c1994f]">
                        {prev.title}
                      </p>
                    </div>
                  </Link>
                )}

                {next && (
                  <Link
                    href={`/portfolio/${next.slug}`}
                    className="group flex items-center justify-end gap-3 border border-[#dfddd7] bg-white p-4 text-right transition-colors hover:border-[#100f17]"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#7d7d84]">
                        Next
                      </p>
                      <p className="truncate font-display text-lg text-[#100f17] group-hover:text-[#c1994f]">
                        {next.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#c1994f]" />
                  </Link>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}

function ProjectShellFallback() {
  return (
    <div className="bg-[#f7f5f1] px-6 pb-20 pt-2 md:px-10">
      <div className="mx-auto h-40 max-w-[1300px] animate-pulse bg-[#dfddd7]" />
      <div className="mx-auto mt-10 grid max-w-[1300px] gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 aspect-[4/3] animate-pulse bg-[#efece6]" />
        <div className="lg:col-span-5 h-64 animate-pulse bg-[#efece6]" />
      </div>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectShellFallback />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}
