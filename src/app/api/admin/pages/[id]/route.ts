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

const updatePageSchema = z.object({
  title: z.string().trim().min(1).optional(),
  slug: z.string().trim().optional(),
  seoTitle: z.string().trim().optional(),
  seoDescription: z.string().trim().optional(),
  showInMenu: z.boolean().optional(),
  published: z.boolean().optional(),
  blocks: z.array(blockSchema).optional(),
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
  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      blocks: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  return NextResponse.json({ page });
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
    const existing = await prisma.page.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updatePageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid page data" },
        { status: 400 }
      );
    }

    let nextSlug = existing.slug;
    if (parsed.data.slug !== undefined) {
      nextSlug = slugify(parsed.data.slug || parsed.data.title || existing.title);
      if (!nextSlug) {
        return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
      }
      if (isReservedSlug(nextSlug)) {
        return NextResponse.json(
          { error: `The slug "/${nextSlug}" is reserved` },
          { status: 400 }
        );
      }
      if (nextSlug !== existing.slug) {
        const [pageCollision, catCollision] = await Promise.all([
          prisma.page.findUnique({ where: { slug: nextSlug } }),
          prisma.category.findUnique({ where: { slug: nextSlug } }),
        ]);
        if (pageCollision || catCollision) {
          return NextResponse.json(
            { error: `The slug "/${nextSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.data.blocks !== undefined) {
        await tx.pageBlock.deleteMany({ where: { pageId: id } });
      }

      const page = await tx.page.update({
        where: { id },
        data: {
          ...(parsed.data.title !== undefined
            ? { title: parsed.data.title }
            : {}),
          slug: nextSlug,
          ...(parsed.data.seoTitle !== undefined
            ? { seoTitle: parsed.data.seoTitle }
            : {}),
          ...(parsed.data.seoDescription !== undefined
            ? { seoDescription: parsed.data.seoDescription }
            : {}),
          ...(parsed.data.showInMenu !== undefined
            ? { showInMenu: parsed.data.showInMenu }
            : {}),
          ...(parsed.data.published !== undefined
            ? { published: parsed.data.published }
            : {}),
          ...(parsed.data.blocks !== undefined
            ? {
                blocks: {
                  create: parsed.data.blocks.map((b, idx) => ({
                    type: b.type,
                    data: b.data,
                    order: idx + 1,
                  })),
                },
              }
            : {}),
        },
        include: {
          blocks: { orderBy: { order: "asc" } },
        },
      });

      if (parsed.data.showInMenu !== undefined) {
        const oldHref = `/${existing.slug}`;
        const newHref = `/${nextSlug}`;
        const menuRow = await tx.menuItem.findFirst({
          where: { href: oldHref },
        });
        if (parsed.data.showInMenu) {
          if (menuRow) {
            await tx.menuItem.update({
              where: { id: menuRow.id },
              data: {
                href: newHref,
                label: parsed.data.title ?? menuRow.label,
                visible: true,
              },
            });
          } else {
            const maxMenuOrder = await tx.menuItem.aggregate({
              _max: { order: true },
            });
            await tx.menuItem.create({
              data: {
                label: page.title,
                href: newHref,
                location: "both",
                order: (maxMenuOrder._max.order ?? 0) + 1,
                visible: true,
              },
            });
          }
        } else if (menuRow) {
          await tx.menuItem.delete({ where: { id: menuRow.id } });
        }
      }

      return page;
    });

    revalidatePages(existing.slug);
    if (updated.slug !== existing.slug) {
      revalidatePages(updated.slug);
    }

    return NextResponse.json({ page: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update page" },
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
    const deleted = await prisma.$transaction(async (tx) => {
      const page = await tx.page.delete({ where: { id } });
      await tx.menuItem.deleteMany({ where: { href: `/${page.slug}` } });
      return page;
    });

    revalidatePages(deleted.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Page not found or could not be deleted" },
      { status: 404 }
    );
  }
}
