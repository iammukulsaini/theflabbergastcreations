"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { BlurImage } from "@/components/common/BlurImage";

interface VideoShowcaseProps {
  title: string;
  coverUrl: string;
  videoUrl: string;
}

function toEmbedUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes("vimeo.com") && !url.hostname.includes("player.")) {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : rawUrl;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}?autoplay=1` : rawUrl;
    }
    if (url.hostname === "youtu.be") {
      const id = url.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : rawUrl;
    }
    if (!url.searchParams.has("autoplay")) {
      url.searchParams.set("autoplay", "1");
    }
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function VideoShowcase({
  title,
  coverUrl,
  videoUrl,
}: VideoShowcaseProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!videoUrl) return null;

  const embedUrl = toEmbedUrl(videoUrl);

  return (
    <>
      <section
        aria-label={title || "Showreel video"}
        className="relative flex h-[360px] sm:h-[480px] md:h-[660px] w-full items-center justify-center overflow-hidden bg-[#100f17]"
      >
        {coverUrl && (
          <BlurImage
            src={coverUrl}
            alt={title || "Studio showreel cover"}
            fill
            sizes="100vw"
            className="object-cover"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-black/25" />

        {/* Centered 101x101px Circular 2px White PLAY Button */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Play studio film"
          className="relative z-10 flex h-[101px] w-[101px] items-center justify-center rounded-full border-2 border-white bg-transparent text-[14px] font-medium uppercase tracking-[0.2em] text-white transition-all duration-300 hover:scale-105 hover:bg-white hover:text-[#100f17]"
        >
          PLAY
        </button>
      </section>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title || "Video player"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 md:p-10"
            onClick={() => setOpen(false)}
          >
            <div
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close video modal"
                className="absolute -top-11 right-0 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-white hover:text-[#c1994f]"
              >
                <span>Close</span>
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-video w-full overflow-hidden bg-black shadow-2xl">
                <iframe
                  src={embedUrl}
                  title={title || "Studio Video"}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
