"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BlurImage } from "@/components/common/BlurImage";

interface AboutSnippetProps {
  heading: string;
  subheading: string;
  bio: string;
  statsYears: string;
  statsPeople: string;
  portraitUrl: string;
  secondaryPortraitUrl?: string;
}

const ABOUT_STAMP_URL =
  "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chroma-about.png";

export function AboutSnippet({
  heading,
  subheading,
  bio,
  statsYears,
  statsPeople,
  portraitUrl,
  secondaryPortraitUrl,
}: AboutSnippetProps) {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-[1300px] items-center gap-14 px-6 md:px-10 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Two Overlapping Portraits + Rotating "About Us" Circular Stamp */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 relative mx-auto w-full max-w-[540px] pb-16 sm:pb-24"
        >
          {/* Primary Top-Left Portrait */}
          <div className="relative aspect-[3/4] w-[74%] overflow-hidden bg-[#efece6]">
            {portraitUrl && (
              <BlurImage
                src={portraitUrl}
                alt={`${heading} — portrait`}
                fill
                sizes="(max-width: 1024px) 75vw, 400px"
                className="object-cover"
              />
            )}
          </div>

          {/* Rotating Circular "About Us" Stamp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-4 z-20 h-32 w-32 sm:right-4 sm:top-6 sm:h-48 sm:w-48"
          >
            <Image
              src={ABOUT_STAMP_URL}
              alt=""
              fill
              sizes="192px"
              className="object-contain animate-slow-spin"
            />
          </div>

          {/* Overlapping Bottom-Right Portrait */}
          {(secondaryPortraitUrl || portraitUrl) && (
            <div className="absolute bottom-0 right-0 z-10 aspect-[10/11] w-[62%] overflow-hidden bg-[#efece6] shadow-xl">
              <BlurImage
                src={secondaryPortraitUrl || portraitUrl}
                alt="Visual storytelling by Vishal Saini"
                fill
                sizes="(max-width: 1024px) 60vw, 340px"
                className="object-cover"
              />
            </div>
          )}
        </motion.div>

        {/* Right Column: Vishal Saini, Subtitle, Bio, Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-6 space-y-6"
        >
          <div>
            <h2 className="font-display text-4xl font-normal text-[#100f17] sm:text-[57px] sm:leading-[1.06]">
              {heading}
            </h2>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.28em] text-[#7d7d84]">
              {subheading}
            </p>
          </div>

          <p className="max-w-lg text-[16px] leading-[1.625] text-[#7d7d84]">
            {bio}
          </p>

          <div className="grid grid-cols-2 gap-8 pt-4 max-w-sm">
            <div>
              <p className="text-sm font-medium text-[#100f17]">Years</p>
              <p className="mt-2 font-display text-5xl font-normal text-[#100f17] sm:text-6xl">
                {statsYears}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-[#100f17]">People</p>
              <p className="mt-2 font-display text-5xl font-normal text-[#100f17] sm:text-6xl">
                {statsPeople}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
