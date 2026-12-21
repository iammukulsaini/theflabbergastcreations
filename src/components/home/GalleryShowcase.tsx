"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BlurImage } from "@/components/common/BlurImage";

export interface CategoryCardData {
  id: string;
  name: string;
  slug: string;
  coverImage: string;
  coverAlt: string;
  description: string;
  _count?: { projects: number };
}

export interface FeaturedProjectData {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  coverAlt: string;
  projectDate: string;
  category: { name: string; slug: string };
}

interface GalleryShowcaseProps {
  eyebrow: string;
  heading: string;
  categories: CategoryCardData[];
  featuredProjects?: FeaturedProjectData[];
}

export function GalleryShowcase({
  eyebrow,
  heading,
  categories,
}: GalleryShowcaseProps) {
  // Group categories into 4 staggered masonry columns matching the live WordPress layout:
  // Col 0: card 0 (tall), card 4 (short)
  // Col 1: card 1 (short), card 2 (tall)
  // Col 2: card 3 (tall), card 5 (short)
  // Col 3: remaining tall cards (e.g. card 6+)
  const columns: Array<Array<{ cat: CategoryCardData; tall: boolean }>> = [
    [],
    [],
    [],
    [],
  ];

  categories.forEach((cat, idx) => {
    const colIdx = idx % 4;
    const posInCol = Math.floor(idx / 4);
    // Alternate tall/short across columns for the staggered masonry rhythm
    const tall = colIdx % 2 === 0 ? posInCol % 2 === 0 : posInCol % 2 === 1;
    columns[colIdx].push({ cat, tall });
  });

  return (
    <section
      id="our-gallery"
      className="bg-[#efece6] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1300px] px-6 md:px-10">
        {/* Centered Header */}
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#7d7d84]">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl font-normal tracking-tight text-[#100f17] sm:text-[57px] sm:leading-[1.06]">
            {heading}
          </h2>

          {/* Category quick links */}
          <nav
            aria-label="Portfolio categories"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/${cat.slug}`}
                className="text-sm text-[#7d7d84] transition-colors hover:text-[#100f17] hover:underline underline-offset-4"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* 4-Column Staggered Asymmetric Photo Grid (clean photos by default, dark hover reveal) */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 items-start">
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-6">
              {col.map(({ cat, tall }, itemIdx) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: (colIdx + itemIdx) * 0.06,
                  }}
                >
                  <Link
                    href={`/${cat.slug}`}
                    className={`group relative block w-full overflow-hidden bg-[#dfddd7] ${
                      tall ? "aspect-[2/3]" : "aspect-[3/2]"
                    }`}
                  >
                    {cat.coverImage ? (
                      <BlurImage
                        src={cat.coverImage}
                        alt={cat.coverAlt || cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-[#dfddd7]" />
                    )}

                    {/* Mobile/tablet always-visible bottom caption; desktop hover-only overlay matching live site */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 md:hidden">
                      <span className="font-editorial text-xl font-light tracking-wide text-white">
                        {cat.name}
                      </span>
                    </div>
                    <div className="hidden md:flex absolute inset-0 items-center justify-center bg-[#100f17]/0 opacity-0 transition-all duration-300 group-hover:bg-[#100f17]/65 group-hover:opacity-100">
                      <span className="font-editorial text-[25px] font-light tracking-wide text-white px-4 text-center">
                        {cat.name}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
