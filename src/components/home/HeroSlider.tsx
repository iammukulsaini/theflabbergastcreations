"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { BlurImage } from "@/components/common/BlurImage";

export interface HeroSlideItem {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
  subcaption: string;
}

interface HeroSliderProps {
  slides: HeroSlideItem[];
  defaultCaption: string;
  defaultSubcaption: string;
}

export function HeroSlider({
  slides,
  defaultCaption,
  defaultSubcaption,
}: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const next = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [count, next]);

  const activeSlide = slides[index];
  const caption = activeSlide?.caption || defaultCaption;
  const subcaption = activeSlide?.subcaption || defaultSubcaption;

  const scrollToGallery = () => {
    const el = document.getElementById("our-gallery");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      aria-label="Featured Photography Showcase"
      className="relative flex h-[86vh] min-h-[580px] max-h-[760px] w-full items-end overflow-hidden bg-[#100f17]"
    >
      {/* Full-bleed Autoplay Background Slides */}
      <AnimatePresence mode="sync">
        {activeSlide && (
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.1, ease: "easeInOut" },
              scale: { duration: 6, ease: "easeOut" },
            }}
            className="absolute inset-0"
          >
            <BlurImage
              src={activeSlide.imageUrl}
              alt={activeSlide.alt || caption}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Dark Scrim matching live hero readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/35"
      />

      {/* Bottom Bar: Bottom-Left Stacked Captions + Bottom-Right Scroll Down */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-6 px-6 pb-10 md:flex-row md:items-end md:justify-between md:px-14 md:pb-14">
        <div className="max-w-4xl">
          <p className="font-display text-lg text-white/95 sm:text-[22px] tracking-wide">
            {caption}
          </p>
          <h1 className="mt-1 font-display text-5xl font-normal leading-[0.98] tracking-tight text-white sm:text-7xl md:text-[84px]">
            {subcaption}
          </h1>
        </div>

        <button
          type="button"
          onClick={scrollToGallery}
          className="inline-flex items-center gap-2 self-start text-sm font-medium tracking-wide text-white transition-opacity hover:opacity-80 md:self-end"
        >
          <span>Scroll Down</span>
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
