"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { BlurImage } from "@/components/common/BlurImage";

export interface GalleryImageItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
}

export function ProjectGalleryLightbox({
  images,
  projectTitle,
}: {
  images: GalleryImageItem[];
  projectTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((i) =>
      i === null ? null : (i - 1 + images.length) % images.length
    );
  }, [images.length]);
  const next = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, prev, next]);

  if (images.length === 0) return null;

  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  return (
    <>
      {/* Single-column full-width stacked editorial gallery matching live WP layout */}
      <div className="space-y-6">
        {images.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`View ${img.alt || `${projectTitle} photo ${idx + 1}`} in lightbox`}
            className="group relative block w-full overflow-hidden bg-[#dfddd7] text-left focus-visible:outline-2 focus-visible:outline-[#c1994f]"
          >
            <BlurImage
              src={img.url}
              alt={img.alt || `${projectTitle} frame ${idx + 1}`}
              width={1400}
              height={950}
              sizes="(max-width: 1024px) 100vw, 760px"
              className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/25 group-hover:opacity-100">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#100f17] shadow">
                <Expand className="h-4 w-4" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {activeImage && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-4 md:p-8"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#d1d3d5]">
              <span>
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label="Close lightbox"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-white hover:border-[#c1994f] hover:text-[#c1994f]"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="relative mx-auto my-4 flex h-[75vh] w-full max-w-6xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <BlurImage
                src={activeImage.url}
                alt={activeImage.alt || projectTitle}
                fill
                sizes="100vw"
                className="object-contain"
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:border-[#c1994f] hover:text-[#c1994f]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:border-[#c1994f] hover:text-[#c1994f]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <p className="text-center text-xs text-[#d1d3d5]">
              {activeImage.caption || activeImage.alt || projectTitle}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
