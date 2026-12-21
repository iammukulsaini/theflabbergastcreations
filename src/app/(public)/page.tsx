import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/site-data";
import {
  getCategories,
  getClientLogos,
  getHeroSlides,
  getTestimonials,
} from "@/lib/public-data";
import { HeroSlider } from "@/components/home/HeroSlider";
import { GalleryShowcase } from "@/components/home/GalleryShowcase";
import { AboutSnippet } from "@/components/home/AboutSnippet";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { ClientLogosStrip } from "@/components/home/ClientLogosStrip";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "The Flabbergast Creations | Vishal Saini Photography Studio",
  description:
    "We craft emotional photo projects across weddings, pre-weddings, fashion, architectural, and product photography in Jaipur, Rajasthan.",
};

export default async function HomePage() {
  const [settings, slides, categories, testimonials, clientLogos] =
    await Promise.all([
      getSiteSettings(),
      getHeroSlides(),
      getCategories(),
      getTestimonials(),
      getClientLogos(),
    ]);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://theflabbergastcreations.com"
  ).replace(/\/$/, "");

  const socialUrls = [
    settings.instagramUrl,
    settings.facebookUrl,
    settings.twitterUrl,
    settings.youtubeUrl,
  ].filter((u) => Boolean(u && u.trim() && u !== "#"));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "PhotographyBusiness",
          name: settings.siteTitle,
          description: settings.aboutBio,
          url: siteUrl,
          telephone: settings.phone,
          email: settings.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: "A-9 Arya Nagar, Murlipura",
            addressLocality: "Jaipur",
            addressRegion: "Rajasthan",
            addressCountry: "IN",
          },
          founder: {
            "@type": "Person",
            name: settings.aboutHeading,
          },
          ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
        }}
      />
      <HeroSlider
        slides={slides}
        defaultCaption={settings.heroCaption}
        defaultSubcaption={settings.heroSubcaption}
      />

      <GalleryShowcase
        eyebrow={settings.galleryEyebrow}
        heading={settings.galleryHeading}
        categories={categories}
      />

      <AboutSnippet
        heading={settings.aboutHeading}
        subheading={settings.aboutSubheading}
        bio={settings.aboutBio}
        statsYears={settings.statsYears}
        statsPeople={settings.statsPeople}
        portraitUrl={settings.aboutPortraitUrl}
        secondaryPortraitUrl={settings.aboutSecondaryPortraitUrl}
      />

      <TestimonialsCarousel testimonials={testimonials} />

      <VideoShowcase
        title={settings.videoTitle}
        coverUrl={settings.videoCoverUrl}
        videoUrl={settings.videoUrl}
      />

      <ClientLogosStrip logos={clientLogos} />
    </>
  );
}
