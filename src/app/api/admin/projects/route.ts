import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { slugify } from "@/lib/slugify";
import { revalidateProjects } from "@/lib/revalidate";

const imageItemSchema = z.object({
  url: z.string().trim().min(1),
  alt: z.string().trim().optional().default(""),
  caption: z.string().trim().optional().default(""),
});

const createProjectSchema = z.object({
  title: z.string().trim().min(1, "Project title is required"),
  slug: z.string().trim().optional(),
  categoryId: z.string().trim().min(1, "Category is required"),
  coverImage: z.string().trim().optional().default(""),
  coverAlt: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  client: z.string().trim().optional().default(""),
  art: z.string().trim().optional().default(""),
  tech: z.string().trim().optional().default(""),
  projectDate: z.string().trim().optional().default(""),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  images: z.array(imageItemSchema).optional().default([]),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { images: true } },
    },
  });

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category not found" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.slug || parsed.data.title);
    if (!slug) {
      return NextResponse.json(
        { error: "Could not generate a valid project slug" },
        { status: 400 }
      );
    }

    const existing = await prisma.project.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `A project with slug "${slug}" already exists` },
        { status: 409 }
      );
    }

    const maxOrder = await prisma.project.aggregate({
      _max: { order: true },
    });

    const created = await prisma.project.create({
      data: {
        title: parsed.data.title,
        slug,
        categoryId: category.id,
        coverImage: parsed.data.coverImage,
        coverAlt: parsed.data.coverAlt || parsed.data.title,
        description: parsed.data.description,
        client: parsed.data.client,
        art: parsed.data.art,
        tech: parsed.data.tech,
        projectDate: parsed.data.projectDate,
        featured: parsed.data.featured,
        published: parsed.data.published,
        order: (maxOrder._max.order ?? 0) + 1,
        images: {
          create: parsed.data.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt || `${parsed.data.title} frame ${idx + 1}`,
            caption: img.caption || "",
            order: idx + 1,
          })),
        },
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { order: "asc" } },
      },
    });

    revalidateProjects(created.slug, category.slug);

    return NextResponse.json({ project: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
