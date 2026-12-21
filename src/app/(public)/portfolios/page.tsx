import type { Metadata } from "next";
import Link from "next/link";
import { getCategories } from "@/lib/public-data";
import { BlurImage } from "@/components/common/BlurImage";
import { PageTitleBanner } from "@/components/common/PageTitleBanner";

export const metadata: Metadata = {
  title: "Portfolios",
  description:
    "Explore photography categories by The Flabbergast Creations: Wedding, Pre Wedding, Fashion, Architectural, Products, and Workshops.",
};

export default async function PortfoliosPage() {
  const categories = await getCategories();

  return (
    <div className="bg-[#f7f5f1]">
      <PageTitleBanner title="Portfolios" />

      {/* Full-bleed 3-Column ZERO-GAP Edge-to-Edge Photo Grid */}
      <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/${cat.slug}`}
            className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#dfddd7]"
          >
            {cat.coverImage ? (
              <BlurImage
                src={cat.coverImage}
                alt={cat.coverAlt || cat.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33.33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-[#dfddd7]" />
            )}

            {/* Mobile/tablet caption + desktop hover-only dark overlay */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 md:hidden">
              <h2 className="font-display text-2xl font-normal text-white">
                {cat.name}
              </h2>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-[#c1994f]">
                {cat._count.projects}{" "}
                {cat._count.projects === 1 ? "Project" : "Projects"}
              </p>
            </div>
            <div className="hidden md:flex absolute inset-0 flex-col items-center justify-center bg-[#100f17]/0 p-6 opacity-0 transition-all duration-300 group-hover:bg-[#100f17]/80 group-hover:opacity-100">
              <h2 className="font-display text-3xl font-normal text-white text-center">
                {cat.name}
              </h2>
              <p className="mt-1.5 text-xs uppercase tracking-[0.22em] text-[#c1994f]">
                {cat._count.projects}{" "}
                {cat._count.projects === 1 ? "Project" : "Projects"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
