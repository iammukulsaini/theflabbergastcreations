import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageForm } from "@/components/admin/PageForm";

export const metadata: Metadata = {
  title: "Edit Page",
};

export default async function EditCustomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      blocks: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!page) {
    notFound();
  }

  return (
    <PageForm
      initialData={{
        id: page.id,
        title: page.title,
        slug: page.slug,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        showInMenu: page.showInMenu,
        published: page.published,
        blocks: page.blocks.map((b) => ({
          id: b.id,
          type: b.type,
          data: b.data,
        })),
      }}
    />
  );
}
