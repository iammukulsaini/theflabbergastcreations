import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PagesManager } from "@/components/admin/PagesManager";

export const metadata: Metadata = {
  title: "Custom Pages",
};

export default async function AdminPagesListPage() {
  const pages = await prisma.page.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: {
      _count: { select: { blocks: true } },
    },
  });

  return <PagesManager initialPages={pages} />;
}
