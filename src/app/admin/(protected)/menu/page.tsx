import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MenuManager } from "@/components/admin/MenuManager";

export const metadata: Metadata = {
  title: "Navigation Menu",
};

export default async function AdminMenuPage() {
  const [items, categories, pages] = await Promise.all([
    prisma.menuItem.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.category.findMany({
      orderBy: [{ order: "asc" }],
      select: { name: true, slug: true },
    }),
    prisma.page.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }],
      select: { title: true, slug: true },
    }),
  ]);

  const quickSuggestions = [
    ...categories.map((c) => ({ label: c.name, href: `/${c.slug}` })),
    ...pages.map((p) => ({ label: p.title, href: `/${p.slug}` })),
  ];

  return (
    <MenuManager initialItems={items} quickSuggestions={quickSuggestions} />
  );
}
