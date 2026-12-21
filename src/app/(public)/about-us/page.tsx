import type { Metadata } from "next";
import Image from "next/image";
import { Mail } from "lucide-react";
import { getSiteSettings } from "@/lib/site-data";
import { getClientLogos, getTestimonials } from "@/lib/public-data";
import { BlurImage } from "@/components/common/BlurImage";
import { PageTitleBanner } from "@/components/common/PageTitleBanner";
import { SkillBars } from "@/components/about/SkillBars";
import { AboutTestimonials } from "@/components/about/AboutTestimonials";
import { ClientLogosStrip } from "@/components/home/ClientLogosStrip";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Vishal Saini — light, love, legacy. Jaipur-based photographer specializing in architectural, wedding, pre-wedding, fashion, product, and portrait photography.",
};

const ABOUT_STAMP_URL =
  "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chroma-about.png";

export default async function AboutUsPage() {
  const [settings, testimonials, clientLogos] = await Promise.all([
    getSiteSettings(),
    getTestimonials(),
    getClientLogos(),
  ]);

  return (
    <div className="bg-[#f7f5f1]">
      <PageTitleBanner title="About Us" />

      {/* Overlapping Portraits + Vishal Saini Bio & Stats */}
      <section className="mx-auto max-w-[1300px] px-6 py-16 md:px-10 md:py-24">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6 relative mx-auto w-full max-w-[540px] pb-16 sm:pb-24">
            <div className="relative aspect-[3/4] w-[74%] overflow-hidden bg-[#dfddd7]">
              {settings.aboutPortraitUrl && (
                <BlurImage
                  src={settings.aboutPortraitUrl}
                  alt={`${settings.aboutHeading} portrait`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 75vw, 400px"
                  className="object-cover"
                />
              )}
            </div>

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

            {(settings.aboutSecondaryPortraitUrl ||
              settings.aboutPortraitUrl) && (
              <div className="absolute bottom-0 right-0 z-10 aspect-[10/11] w-[62%] overflow-hidden bg-[#dfddd7] shadow-xl">
                <BlurImage
                  src={
                    settings.aboutSecondaryPortraitUrl ||
                    settings.aboutPortraitUrl
                  }
                  alt="Studio work by Vishal Saini"
                  fill
                  sizes="(max-width: 1024px) 60vw, 340px"
                  className="object-cover"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="font-display text-4xl font-normal text-[#100f17] sm:text-[57px] sm:leading-[1.06]">
                {settings.aboutHeading}
              </h2>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.28em] text-[#7d7d84]">
                {settings.aboutSubheading}
              </p>
            </div>

            <div className="space-y-4 text-[16px] leading-[1.65] text-[#7d7d84]">
              <p>{settings.aboutExtendedBio || settings.aboutBio}</p>
              <p>
                Thank you for stopping by. I&apos;d love to work together and
                create something meaningful.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-4 max-w-sm">
              <div>
                <p className="text-sm font-medium text-[#100f17]">Years</p>
                <p className="mt-2 font-display text-5xl text-[#100f17] sm:text-6xl">
                  {settings.statsYears}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-[#100f17]">People</p>
                <p className="mt-2 font-display text-5xl text-[#100f17] sm:text-6xl">
                  {settings.statsPeople}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stories in Stillness + Skill Bars */}
      <section className="mx-auto max-w-[1300px] border-t border-[#e5dfdb] px-6 py-20 md:px-10 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#7d7d84]">
              About Us
            </p>
            <h2 className="font-display text-4xl font-normal text-[#100f17] sm:text-5xl">
              Stories in stillness
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#7d7d84]">
              Passionate photographer specializing in architectural, wedding,
              fashion, product, and portrait photography, creating authentic,
              emotional visuals. Experienced with leading brands including
              Jewels Emporium, RiDanKo, Sketch, Noor, and Clayboy.in, delivering
              timeless imagery that captures stories, connections, and
              meaningful moments beautifully.
            </p>

            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-4 pt-2 text-sm text-[#100f17] transition-colors hover:text-[#c1994f]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#100f17] shadow-xs">
                <Mail className="h-4 w-4" />
              </span>
              <span className="font-medium">{settings.email}</span>
            </a>
          </div>

          <div className="lg:col-span-6">
            <SkillBars skills={settings.skillBars} />
          </div>
        </div>
      </section>

      <AboutTestimonials testimonials={testimonials} />

      <ClientLogosStrip logos={clientLogos} />
    </div>
  );
}
