import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { isReservedSlug, slugify } from "@/lib/slugify";
import { revalidateCategories } from "@/lib/revalidate";

const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  slug: z.string().trim().optional(),
  coverImage: z.string().trim().optional().default(""),
  coverAlt: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  visibleInMenu: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { projects: true } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.slug || parsed.data.name);
    if (!slug) {
      return NextResponse.json(
        { error: "Could not derive a valid URL slug" },
        { status: 400 }
      );
    }
    if (isReservedSlug(slug)) {
      return NextResponse.json(
        { error: `The slug "/${slug}" is reserved by the system` },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `A category with slug "/${slug}" already exists` },
        { status: 409 }
      );
    }

    const maxOrder = await prisma.category.aggregate({
      _max: { order: true },
    });

    const created = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        coverImage: parsed.data.coverImage,
        coverAlt: parsed.data.coverAlt || parsed.data.name,
        description: parsed.data.description,
        visibleInMenu: parsed.data.visibleInMenu,
        order: (maxOrder._max.order ?? 0) + 1,
      },
      include: {
        _count: { select: { projects: true } },
      },
    });

    revalidateCategories(created.slug);

    return NextResponse.json({ category: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
