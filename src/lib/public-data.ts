import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getHeroSlides() {
  "use cache";
  cacheTag("hero-slides", "site-settings");
  cacheLife("max");

  return prisma.heroSlide.findMany({
    where: { active: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
}

export async function getCategories() {
  "use cache";
  cacheTag("categories");
  cacheLife("max");

  return prisma.category.findMany({
    where: { visibleInMenu: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: {
          projects: { where: { published: true } },
        },
      },
    },
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheTag("categories", `category-${slug}`, "projects");
  cacheLife("max");

  return prisma.category.findUnique({
    where: { slug },
    include: {
      projects: {
        where: { published: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      },
    },
  });
}

export async function getFeaturedProjects() {
  "use cache";
  cacheTag("projects");
  cacheLife("max");

  return prisma.project.findMany({
    where: { published: true, featured: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    take: 6,
    include: {
      category: {
        select: { name: true, slug: true },
      },
    },
  });
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag("projects", `project-${slug}`);
  cacheLife("max");

  return prisma.project.findUnique({
    where: { slug },
    include: {
      category: true,
      images: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function getAdjacentProjects(projectId: string, categoryId: string) {
  "use cache";
  cacheTag("projects");
  cacheLife("max");

  const list = await prisma.project.findMany({
    where: { published: true, categoryId },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      coverImage: true,
    },
  });

  const idx = list.findIndex((p) => p.id === projectId);
  if (idx === -1 || list.length < 2) {
    return { prev: null, next: null };
  }

  return {
    prev: idx > 0 ? list[idx - 1] : list[list.length - 1],
    next: idx < list.length - 1 ? list[idx + 1] : list[0],
  };
}

export async function getTestimonials() {
  "use cache";
  cacheTag("testimonials");
  cacheLife("max");

  return prisma.testimonial.findMany({
    where: { active: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
}

export async function getClientLogos() {
  "use cache";
  cacheTag("client-logos");
  cacheLife("max");

  return prisma.clientLogo.findMany({
    where: { active: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
}

export async function getPageBySlug(slug: string) {
  "use cache";
  cacheTag("pages", `page-${slug}`);
  cacheLife("max");

  return prisma.page.findUnique({
    where: { slug },
    include: {
      blocks: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function getAllDynamicSlugs() {
  "use cache";
  cacheTag("categories", "pages");
  cacheLife("max");

  const [categories, pages] = await Promise.all([
    prisma.category.findMany({ select: { slug: true } }),
    prisma.page.findMany({
      where: { published: true },
      select: { slug: true },
    }),
  ]);

  const reserved = new Set([
    "about-us",
    "portfolios",
    "contact-us",
    "portfolio",
    "admin",
    "api",
  ]);

  const slugs = new Set<string>();
  for (const c of categories) {
    if (!reserved.has(c.slug)) slugs.add(c.slug);
  }
  for (const p of pages) {
    if (!reserved.has(p.slug)) slugs.add(p.slug);
  }
  return Array.from(slugs);
}

export async function getAllProjectSlugs() {
  "use cache";
  cacheTag("projects");
  cacheLife("max");

  const projects = await prisma.project.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return projects.map((p) => p.slug);
}
