import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { revalidateNavigation } from "@/lib/revalidate";

const menuItemSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  href: z.string().trim().min(1, "URL / path is required"),
  location: z.enum(["header", "footer", "both"]).default("both"),
  openInNewTab: z.boolean().optional().default(false),
  visible: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.menuItem.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = menuItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid menu item" },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.menuItem.aggregate({ _max: { order: true } });

    const item = await prisma.menuItem.create({
      data: {
        label: parsed.data.label,
        href: parsed.data.href,
        location: parsed.data.location,
        openInNewTab: parsed.data.openInNewTab,
        visible: parsed.data.visible,
        order: (maxOrder._max.order ?? 0) + 1,
      },
    });

    revalidateNavigation();
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create menu item" },
      { status: 500 }
    );
  }
}
