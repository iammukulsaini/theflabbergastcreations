import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { revalidateSettings } from "@/lib/revalidate";

const skillBarSchema = z.object({
  label: z.string().trim().min(1),
  percentage: z.number().min(0).max(100),
});

const heroSlideSchema = z.object({
  imageUrl: z.string().trim().min(1),
  alt: z.string().trim().optional().default(""),
  caption: z.string().trim().optional().default(""),
  subcaption: z.string().trim().optional().default(""),
  active: z.boolean().optional().default(true),
});

const testimonialSchema = z.object({
  name: z.string().trim().min(1),
  role: z.string().trim().optional().default("Client"),
  avatarUrl: z.string().trim().optional().default(""),
  avatarAlt: z.string().trim().optional().default(""),
  quote: z.string().trim().min(1),
  active: z.boolean().optional().default(true),
});

const clientLogoSchema = z.object({
  name: z.string().trim().min(1),
  logoUrl: z.string().trim().min(1),
  alt: z.string().trim().optional().default(""),
  websiteUrl: z.string().trim().optional().default(""),
  active: z.boolean().optional().default(true),
});

const settingsPayloadSchema = z.object({
  siteTitle: z.string().trim().min(1),
  siteTagline: z.string().trim().optional().default(""),
  logoUrl: z.string().trim().optional().default(""),
  logoAlt: z.string().trim().optional().default(""),
  heroCaption: z.string().trim().optional().default(""),
  heroSubcaption: z.string().trim().optional().default(""),
  galleryEyebrow: z.string().trim().optional().default("our gallery"),
  galleryHeading: z
    .string()
    .trim()
    .optional()
    .default("Emotional photo projects"),
  aboutHeading: z.string().trim().optional().default("Vishal Saini"),
  aboutSubheading: z.string().trim().optional().default("light, love, legacy"),
  aboutBio: z.string().trim().optional().default(""),
  aboutExtendedBio: z.string().trim().optional().default(""),
  aboutPortraitUrl: z.string().trim().optional().default(""),
  aboutSecondaryPortraitUrl: z.string().trim().optional().default(""),
  statsYears: z.string().trim().optional().default("80+"),
  statsPeople: z.string().trim().optional().default("8080+"),
  skillBars: z.array(skillBarSchema).optional().default([]),
  videoTitle: z.string().trim().optional().default(""),
  videoCoverUrl: z.string().trim().optional().default(""),
  videoUrl: z.string().trim().optional().default(""),
  address: z.string().trim().optional().default(""),
  phone: z.string().trim().optional().default(""),
  email: z.string().trim().optional().default(""),
  googleMapUrl: z.string().trim().optional().default(""),
  footerText: z.string().trim().optional().default(""),
  facebookUrl: z.string().trim().optional().default(""),
  instagramUrl: z.string().trim().optional().default(""),
  twitterUrl: z.string().trim().optional().default(""),
  youtubeUrl: z.string().trim().optional().default(""),
  heroSlides: z.array(heroSlideSchema).optional(),
  testimonials: z.array(testimonialSchema).optional(),
  clientLogos: z.array(clientLogoSchema).optional(),
});

export async function PUT(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = settingsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings data" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    await prisma.$transaction(async (tx) => {
      await tx.siteSetting.upsert({
        where: { id: "default" },
        update: {
          siteTitle: d.siteTitle,
          siteTagline: d.siteTagline,
          logoUrl: d.logoUrl,
          logoAlt: d.logoAlt,
          heroCaption: d.heroCaption,
          heroSubcaption: d.heroSubcaption,
          galleryEyebrow: d.galleryEyebrow,
          galleryHeading: d.galleryHeading,
          aboutHeading: d.aboutHeading,
          aboutSubheading: d.aboutSubheading,
          aboutBio: d.aboutBio,
          aboutExtendedBio: d.aboutExtendedBio,
          aboutPortraitUrl: d.aboutPortraitUrl,
          aboutSecondaryPortraitUrl: d.aboutSecondaryPortraitUrl,
          statsYears: d.statsYears,
          statsPeople: d.statsPeople,
          skillBarsJson: JSON.stringify(d.skillBars),
          videoTitle: d.videoTitle,
          videoCoverUrl: d.videoCoverUrl,
          videoUrl: d.videoUrl,
          address: d.address,
          phone: d.phone,
          email: d.email,
          googleMapUrl: d.googleMapUrl,
          footerText: d.footerText,
          facebookUrl: d.facebookUrl,
          instagramUrl: d.instagramUrl,
          twitterUrl: d.twitterUrl,
          youtubeUrl: d.youtubeUrl,
        },
        create: {
          id: "default",
          siteTitle: d.siteTitle,
          siteTagline: d.siteTagline,
          logoUrl: d.logoUrl,
          logoAlt: d.logoAlt,
          heroCaption: d.heroCaption,
          heroSubcaption: d.heroSubcaption,
          galleryEyebrow: d.galleryEyebrow,
          galleryHeading: d.galleryHeading,
          aboutHeading: d.aboutHeading,
          aboutSubheading: d.aboutSubheading,
          aboutBio: d.aboutBio,
          aboutExtendedBio: d.aboutExtendedBio,
          aboutPortraitUrl: d.aboutPortraitUrl,
          aboutSecondaryPortraitUrl: d.aboutSecondaryPortraitUrl,
          statsYears: d.statsYears,
          statsPeople: d.statsPeople,
          skillBarsJson: JSON.stringify(d.skillBars),
          videoTitle: d.videoTitle,
          videoCoverUrl: d.videoCoverUrl,
          videoUrl: d.videoUrl,
          address: d.address,
          phone: d.phone,
          email: d.email,
          googleMapUrl: d.googleMapUrl,
          footerText: d.footerText,
          facebookUrl: d.facebookUrl,
          instagramUrl: d.instagramUrl,
          twitterUrl: d.twitterUrl,
          youtubeUrl: d.youtubeUrl,
        },
      });

      if (d.heroSlides !== undefined) {
        await tx.heroSlide.deleteMany();
        if (d.heroSlides.length > 0) {
          await tx.heroSlide.createMany({
            data: d.heroSlides.map((s, idx) => ({
              imageUrl: s.imageUrl,
              alt: s.alt,
              caption: s.caption || d.heroCaption,
              subcaption: s.subcaption || d.heroSubcaption,
              active: s.active,
              order: idx + 1,
            })),
          });
        }
      }

      if (d.testimonials !== undefined) {
        await tx.testimonial.deleteMany();
        if (d.testimonials.length > 0) {
          await tx.testimonial.createMany({
            data: d.testimonials.map((t, idx) => ({
              name: t.name,
              role: t.role || "Client",
              avatarUrl: t.avatarUrl,
              avatarAlt: t.avatarAlt || t.name,
              quote: t.quote,
              active: t.active,
              order: idx + 1,
            })),
          });
        }
      }

      if (d.clientLogos !== undefined) {
        await tx.clientLogo.deleteMany();
        if (d.clientLogos.length > 0) {
          await tx.clientLogo.createMany({
            data: d.clientLogos.map((l, idx) => ({
              name: l.name,
              logoUrl: l.logoUrl,
              alt: l.alt || l.name,
              websiteUrl: l.websiteUrl,
              active: l.active,
              order: idx + 1,
            })),
          });
        }
      }
    });

    revalidateSettings();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed saving settings:", err);
    return NextResponse.json(
      { error: "Failed to save settings" },
      { status: 500 }
    );
  }
}
