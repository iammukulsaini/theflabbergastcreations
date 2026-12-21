import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-data";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const metadata: Metadata = {
  title: "Site Settings",
};

export default async function AdminSettingsPage() {
  const [settings, slides, testimonials, logos] = await Promise.all([
    getSiteSettings(),
    prisma.heroSlide.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    prisma.testimonial.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.clientLogo.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return (
    <SettingsManager
      initialSettings={settings}
      initialSlides={slides.map((s) => ({
        uid: s.id,
        imageUrl: s.imageUrl,
        alt: s.alt,
        caption: s.caption,
        subcaption: s.subcaption,
        active: s.active,
      }))}
      initialTestimonials={testimonials.map((t) => ({
        uid: t.id,
        name: t.name,
        role: t.role,
        avatarUrl: t.avatarUrl,
        avatarAlt: t.avatarAlt,
        quote: t.quote,
        active: t.active,
      }))}
      initialLogos={logos.map((l) => ({
        uid: l.id,
        name: l.name,
        logoUrl: l.logoUrl,
        alt: l.alt,
        websiteUrl: l.websiteUrl,
        active: l.active,
      }))}
    />
  );
}
