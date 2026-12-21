import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/admin-auth";
import { revalidateNavigation } from "@/lib/revalidate";

const updateMenuItemSchema = z.object({
  label: z.string().trim().min(1).optional(),
  href: z.string().trim().min(1).optional(),
  location: z.enum(["header", "footer", "both"]).optional(),
  openInNewTab: z.boolean().optional(),
  visible: z.boolean().optional(),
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
    const body = await request.json();
    const parsed = updateMenuItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid menu item" },
        { status: 400 }
      );
    }

    const item = await prisma.menuItem.update({
      where: { id },
      data: parsed.data,
    });

    revalidateNavigation();
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json(
      { error: "Menu item not found or update failed" },
      { status: 404 }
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
    await prisma.menuItem.delete({ where: { id } });
    revalidateNavigation();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Menu item not found" },
      { status: 404 }
    );
  }
}
