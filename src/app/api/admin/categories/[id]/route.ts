import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { isReservedSlug, slugify } from "@/lib/slugify";
import { revalidateCategories } from "@/lib/revalidate";

const updateCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").optional(),
  slug: z.string().trim().optional(),
  coverImage: z.string().trim().optional(),
  coverAlt: z.string().trim().optional(),
  description: z.string().trim().optional(),
  visibleInMenu: z.boolean().optional(),
});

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
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    let nextSlug = existing.slug;
    if (parsed.data.slug !== undefined) {
      nextSlug = slugify(parsed.data.slug || parsed.data.name || existing.name);
      if (!nextSlug) {
        return NextResponse.json(
          { error: "Invalid slug" },
          { status: 400 }
        );
      }
      if (isReservedSlug(nextSlug)) {
        return NextResponse.json(
          { error: `The slug "/${nextSlug}" is reserved` },
          { status: 400 }
        );
      }
      if (nextSlug !== existing.slug) {
        const collision = await prisma.category.findUnique({
          where: { slug: nextSlug },
        });
        if (collision) {
          return NextResponse.json(
            { error: `Slug "/${nextSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        slug: nextSlug,
        ...(parsed.data.coverImage !== undefined
          ? { coverImage: parsed.data.coverImage }
          : {}),
        ...(parsed.data.coverAlt !== undefined
          ? { coverAlt: parsed.data.coverAlt }
          : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description }
          : {}),
        ...(parsed.data.visibleInMenu !== undefined
          ? { visibleInMenu: parsed.data.visibleInMenu }
          : {}),
      },
      include: {
        _count: { select: { projects: true } },
      },
    });

    revalidateCategories(existing.slug);
    if (updated.slug !== existing.slug) {
      revalidateCategories(updated.slug);
    }

    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update category" },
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
    const deleted = await prisma.category.delete({ where: { id } });
    revalidateCategories(deleted.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Category not found or could not be deleted" },
      { status: 404 }
    );
  }
}
