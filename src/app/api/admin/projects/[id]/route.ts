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

const updateProjectSchema = z.object({
  title: z.string().trim().min(1).optional(),
  slug: z.string().trim().optional(),
  categoryId: z.string().trim().min(1).optional(),
  coverImage: z.string().trim().optional(),
  coverAlt: z.string().trim().optional(),
  description: z.string().trim().optional(),
  client: z.string().trim().optional(),
  art: z.string().trim().optional(),
  tech: z.string().trim().optional(),
  projectDate: z.string().trim().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  images: z.array(imageItemSchema).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.project.findUnique({
      where: { id },
      include: { category: { select: { slug: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }

    let nextSlug = existing.slug;
    if (parsed.data.slug !== undefined) {
      nextSlug = slugify(parsed.data.slug || parsed.data.title || existing.title);
      if (!nextSlug) {
        return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
      }
      if (nextSlug !== existing.slug) {
        const collision = await prisma.project.findUnique({
          where: { slug: nextSlug },
        });
        if (collision) {
          return NextResponse.json(
            { error: `Slug "${nextSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.data.images !== undefined) {
        await tx.projectImage.deleteMany({ where: { projectId: id } });
      }

      return tx.project.update({
        where: { id },
        data: {
          ...(parsed.data.title !== undefined
            ? { title: parsed.data.title }
            : {}),
          slug: nextSlug,
          ...(parsed.data.categoryId !== undefined
            ? { categoryId: parsed.data.categoryId }
            : {}),
          ...(parsed.data.coverImage !== undefined
            ? { coverImage: parsed.data.coverImage }
            : {}),
          ...(parsed.data.coverAlt !== undefined
            ? { coverAlt: parsed.data.coverAlt }
            : {}),
          ...(parsed.data.description !== undefined
            ? { description: parsed.data.description }
            : {}),
          ...(parsed.data.client !== undefined
            ? { client: parsed.data.client }
            : {}),
          ...(parsed.data.art !== undefined ? { art: parsed.data.art } : {}),
          ...(parsed.data.tech !== undefined ? { tech: parsed.data.tech } : {}),
          ...(parsed.data.projectDate !== undefined
            ? { projectDate: parsed.data.projectDate }
            : {}),
          ...(parsed.data.featured !== undefined
            ? { featured: parsed.data.featured }
            : {}),
          ...(parsed.data.published !== undefined
            ? { published: parsed.data.published }
            : {}),
          ...(parsed.data.images !== undefined
            ? {
                images: {
                  create: parsed.data.images.map((img, idx) => ({
                    url: img.url,
                    alt:
                      img.alt ||
                      `${parsed.data.title || existing.title} frame ${idx + 1}`,
                    caption: img.caption || "",
                    order: idx + 1,
                  })),
                },
              }
            : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { order: "asc" } },
        },
      });
    });

    revalidateProjects(existing.slug, existing.category.slug);
    revalidateProjects(updated.slug, updated.category.slug);

    return NextResponse.json({ project: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const deleted = await prisma.project.delete({
      where: { id },
      include: { category: { select: { slug: true } } },
    });

    revalidateProjects(deleted.slug, deleted.category.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Project not found or could not be deleted" },
      { status: 404 }
    );
  }
}
