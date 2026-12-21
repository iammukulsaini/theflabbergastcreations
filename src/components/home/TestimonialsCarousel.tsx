"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BlurImage } from "@/components/common/BlurImage";

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  avatarAlt: string;
  quote: string;
}

export function TestimonialsCarousel({
  testimonials,
}: {
  testimonials: TestimonialItem[];
}) {
  const [active, setActive] = useState(0);

  if (testimonials.length === 0) return null;

  const current = testimonials[active];
  const prev = () =>
    setActive((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setActive((i) => (i + 1) % testimonials.length);

  return (
    <section className="bg-white py-20 md:py-28">
      <div className="relative mx-auto max-w-[1300px] px-6 md:px-10">
        {/* Left/Right Circular Light-Bordered Arrows */}
        {testimonials.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="hidden md:flex absolute left-10 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17] transition-colors hover:border-[#100f17]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="hidden md:flex absolute right-10 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17] transition-colors hover:border-[#100f17]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        <div className="mx-auto max-w-2xl text-center md:px-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              {/* Circular Avatar at Top */}
              {current.avatarUrl && (
                <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full bg-[#efece6]">
                  <BlurImage
                    src={current.avatarUrl}
                    alt={current.avatarAlt || current.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              )}

              {/* Quote */}
              <blockquote className="font-display text-2xl leading-[1.45] text-[#100f17] sm:text-[26px]">
                {current.quote}
              </blockquote>

              {/* Gold Quote Glyph */}
              <p
                aria-hidden="true"
                className="font-display text-4xl leading-none text-[#c1994f]"
              >
                &rdquo;
              </p>

              {/* Author Name + Role */}
              <div>
                <p className="font-display text-xl text-[#100f17]">
                  {current.name}
                </p>
                <p className="mt-0.5 text-sm text-[#7d7d84]">{current.role}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pagination Dots + Mobile Arrows */}
          {testimonials.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-3">
                {testimonials.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show testimonial from ${t.name}`}
                    className={`h-2.5 w-2.5 rounded-full transition-all ${
                      i === active
                        ? "bg-[#c1994f]"
                        : "border border-[#b9b8b4] bg-transparent hover:border-[#100f17]"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17]"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
