import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { isReservedSlug, slugify } from "@/lib/slugify";
import { revalidatePages } from "@/lib/revalidate";

const blockSchema = z.object({
  type: z.enum(["text", "image", "gallery", "video", "two-column"]),
  data: z.string(),
});

const createPageSchema = z.object({
  title: z.string().trim().min(1, "Page title is required"),
  slug: z.string().trim().optional(),
  seoTitle: z.string().trim().optional().default(""),
  seoDescription: z.string().trim().optional().default(""),
  showInMenu: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  blocks: z.array(blockSchema).optional().default([]),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pages = await prisma.page.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: {
      _count: { select: { blocks: true } },
    },
  });

  return NextResponse.json({ pages });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createPageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid page data" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.slug || parsed.data.title);
    if (!slug) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }
    if (isReservedSlug(slug)) {
      return NextResponse.json(
        { error: `The slug "/${slug}" is reserved` },
        { status: 400 }
      );
    }

    const [pageCollision, catCollision] = await Promise.all([
      prisma.page.findUnique({ where: { slug } }),
      prisma.category.findUnique({ where: { slug } }),
    ]);

    if (pageCollision || catCollision) {
      return NextResponse.json(
        { error: `The slug "/${slug}" is already used by another page or category` },
        { status: 409 }
      );
    }

    const maxOrder = await prisma.page.aggregate({ _max: { order: true } });

    const created = await prisma.$transaction(async (tx) => {
      const page = await tx.page.create({
        data: {
          title: parsed.data.title,
          slug,
          seoTitle: parsed.data.seoTitle,
          seoDescription: parsed.data.seoDescription,
          showInMenu: parsed.data.showInMenu,
          published: parsed.data.published,
          order: (maxOrder._max.order ?? 0) + 1,
          blocks: {
            create: parsed.data.blocks.map((b, idx) => ({
              type: b.type,
              data: b.data,
              order: idx + 1,
            })),
          },
        },
        include: {
          blocks: { orderBy: { order: "asc" } },
        },
      });

      if (parsed.data.showInMenu) {
        const href = `/${slug}`;
        const existingMenu = await tx.menuItem.findFirst({ where: { href } });
        if (!existingMenu) {
          const maxMenuOrder = await tx.menuItem.aggregate({
            _max: { order: true },
          });
          await tx.menuItem.create({
            data: {
              label: parsed.data.title,
              href,
              location: "both",
              order: (maxMenuOrder._max.order ?? 0) + 1,
              visible: true,
            },
          });
        }
      }

      return page;
    });

    revalidatePages(created.slug);
    return NextResponse.json({ page: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create page" },
      { status: 500 }
    );
  }
}
