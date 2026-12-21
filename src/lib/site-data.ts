import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface SkillBar {
  label: string;
  percentage: number;
}

export interface SiteSettingsData {
  siteTitle: string;
  siteTagline: string;
  logoUrl: string;
  logoAlt: string;
  heroCaption: string;
  heroSubcaption: string;
  galleryEyebrow: string;
  galleryHeading: string;
  aboutHeading: string;
  aboutSubheading: string;
  aboutBio: string;
  aboutExtendedBio: string;
  aboutPortraitUrl: string;
  aboutSecondaryPortraitUrl: string;
  statsYears: string;
  statsPeople: string;
  skillBars: SkillBar[];
  videoTitle: string;
  videoCoverUrl: string;
  videoUrl: string;
  address: string;
  phone: string;
  email: string;
  googleMapUrl: string;
  footerText: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  location: string;
  openInNewTab: boolean;
}

const DEFAULT_SKILLS: SkillBar[] = [
  { label: "Design", percentage: 80 },
  { label: "Photography", percentage: 90 },
  { label: "Videography", percentage: 90 },
];

const DEFAULT_SETTINGS: SiteSettingsData = {
  siteTitle: "The Flabbergast Creations",
  siteTagline: "Photography Studio by Vishal Saini",
  logoUrl:
    "https://theflabbergastcreations.com/wp-content/uploads/2025/06/cropped-Untitled-1.png",
  logoAlt: "The Flabbergast Creations",
  heroCaption: "We craft emotional photo projects",
  heroSubcaption: "Photography Studio",
  galleryEyebrow: "our gallery",
  galleryHeading: "Emotional photo projects",
  aboutHeading: "Vishal Saini",
  aboutSubheading: "light, love, legacy",
  aboutBio:
    "A photographer with a deep passion for capturing stories through the lens—be it architecture, weddings, portraits, or products. With every frame, I aim to blend creativity with clarity, turning fleeting moments into timeless visuals.",
  aboutExtendedBio:
    "A passionate photographer dedicated to telling stories through compelling visuals across architectural, pre-wedding, wedding, fashion, product, and portrait photography.",
  aboutPortraitUrl:
    "https://theflabbergastcreations.com/wp-content/uploads/2023/06/chroma-about.png",
  aboutSecondaryPortraitUrl: "",
  statsYears: "80+",
  statsPeople: "8080+",
  skillBars: DEFAULT_SKILLS,
  videoTitle: "Stories in Motion",
  videoCoverUrl: "",
  videoUrl: "https://player.vimeo.com/video/375445745",
  address: "A-9 Arya Nagar, Murlipura, Jaipur (Rajasthan)",
  phone: "+91-7240190489",
  email: "theflabbergastcreations@gmail.com",
  googleMapUrl:
    "https://maps.google.com/maps?q=A-9%20Arya%20Nagar%2C%20Murlipura%2C%20Jaipur%28Rajasthan%29&t=m&z=13&output=embed&iwloc=near",
  footerText: "The Flabbergast Creations. All rights reserved.",
  facebookUrl: "",
  instagramUrl: "",
  twitterUrl: "",
  youtubeUrl: "",
};

const DEFAULT_MENU: NavMenuItem[] = [
  { id: "home", label: "Home", href: "/", location: "both", openInNewTab: false },
  {
    id: "about",
    label: "About us",
    href: "/about-us",
    location: "both",
    openInNewTab: false,
  },
  {
    id: "portfolio",
    label: "Portfolio",
    href: "/portfolios",
    location: "both",
    openInNewTab: false,
  },
  {
    id: "contact",
    label: "Contact us",
    href: "/contact-us",
    location: "both",
    openInNewTab: false,
  },
];

function parseSkillBars(raw: string | null | undefined): SkillBar[] {
  if (!raw) return DEFAULT_SKILLS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => ({
        label: String(item.label ?? ""),
        percentage: Number(item.percentage ?? 0),
      }));
    }
  } catch {
    // fallback to defaults
  }
  return DEFAULT_SKILLS;
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("max");

  const row = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  if (!row) return DEFAULT_SETTINGS;

  return {
    siteTitle: row.siteTitle || DEFAULT_SETTINGS.siteTitle,
    siteTagline: row.siteTagline || DEFAULT_SETTINGS.siteTagline,
    logoUrl: row.logoUrl || DEFAULT_SETTINGS.logoUrl,
    logoAlt: row.logoAlt || DEFAULT_SETTINGS.logoAlt,
    heroCaption: row.heroCaption || DEFAULT_SETTINGS.heroCaption,
    heroSubcaption: row.heroSubcaption || DEFAULT_SETTINGS.heroSubcaption,
    galleryEyebrow: row.galleryEyebrow || DEFAULT_SETTINGS.galleryEyebrow,
    galleryHeading: row.galleryHeading || DEFAULT_SETTINGS.galleryHeading,
    aboutHeading: row.aboutHeading || DEFAULT_SETTINGS.aboutHeading,
    aboutSubheading: row.aboutSubheading || DEFAULT_SETTINGS.aboutSubheading,
    aboutBio: row.aboutBio || DEFAULT_SETTINGS.aboutBio,
    aboutExtendedBio: row.aboutExtendedBio || DEFAULT_SETTINGS.aboutExtendedBio,
    aboutPortraitUrl: row.aboutPortraitUrl || DEFAULT_SETTINGS.aboutPortraitUrl,
    aboutSecondaryPortraitUrl: row.aboutSecondaryPortraitUrl || "",
    statsYears: row.statsYears || DEFAULT_SETTINGS.statsYears,
    statsPeople: row.statsPeople || DEFAULT_SETTINGS.statsPeople,
    skillBars: parseSkillBars(row.skillBarsJson),
    videoTitle: row.videoTitle || DEFAULT_SETTINGS.videoTitle,
    videoCoverUrl: row.videoCoverUrl || "",
    videoUrl: row.videoUrl || DEFAULT_SETTINGS.videoUrl,
    address: row.address || DEFAULT_SETTINGS.address,
    phone: row.phone || DEFAULT_SETTINGS.phone,
    email: row.email || DEFAULT_SETTINGS.email,
    googleMapUrl: row.googleMapUrl || DEFAULT_SETTINGS.googleMapUrl,
    footerText: row.footerText || DEFAULT_SETTINGS.footerText,
    facebookUrl: row.facebookUrl || "",
    instagramUrl: row.instagramUrl || "",
    twitterUrl: row.twitterUrl || "",
    youtubeUrl: row.youtubeUrl || "",
  };
}

export async function getNavigationMenu(): Promise<NavMenuItem[]> {
  "use cache";
  cacheTag("navigation");
  cacheLife("max");

  const items = await prisma.menuItem.findMany({
    where: { visible: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      label: true,
      href: true,
      location: true,
      openInNewTab: true,
    },
  });

  return items.length > 0 ? items : DEFAULT_MENU;
}
