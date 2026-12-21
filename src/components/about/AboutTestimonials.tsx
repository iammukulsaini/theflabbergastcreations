"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BlurImage } from "@/components/common/BlurImage";
import type { TestimonialItem } from "@/components/home/TestimonialsCarousel";

export function AboutTestimonials({
  testimonials,
}: {
  testimonials: TestimonialItem[];
}) {
  const [active, setActive] = useState(0);

  if (testimonials.length === 0) return null;

  const visibleAvatars = testimonials.slice(0, 3);
  const current = testimonials[active];
  const prev = () =>
    setActive((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setActive((i) => (i + 1) % testimonials.length);

  return (
    <section className="bg-[#f7f5f1] py-20 md:py-28 border-t border-[#e5dfdb]">
      <div className="mx-auto grid max-w-[1300px] items-center gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Row of Avatars + Active Name/Role */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center gap-4">
            {visibleAvatars.map((item, idx) => {
              const isSelected = idx === active % visibleAvatars.length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-label={`Read testimonial from ${item.name}`}
                  className={`relative h-20 w-20 rounded-full transition-all ${
                    isSelected
                      ? "opacity-100 scale-100"
                      : "opacity-45 hover:opacity-80 scale-95"
                  }`}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-full bg-[#dfddd7]">
                    {item.avatarUrl && (
                      <BlurImage
                        src={item.avatarUrl}
                        alt={item.avatarAlt || item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#c1994f] font-display text-lg leading-none text-white"
                    >
                      &rdquo;
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div>
            <p className="font-display text-2xl text-[#100f17]">
              {current.name}
            </p>
            <p className="text-sm text-[#7d7d84]">{current.role}</p>
          </div>
        </div>

        {/* Right Column: Quote + Side-by-Side Arrows */}
        <div className="lg:col-span-7 space-y-8">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="font-display text-2xl leading-[1.45] text-[#100f17] sm:text-[28px]"
            >
              {current.quote}
            </motion.blockquote>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17] transition-colors hover:border-[#100f17]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17] transition-colors hover:border-[#100f17]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
