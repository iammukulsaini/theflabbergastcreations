import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata: Metadata = {
  title: "Edit Project",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [project, categories] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        images: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
      },
    }),
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <ProjectForm
      categories={categories}
      initialData={{
        id: project.id,
        title: project.title,
        slug: project.slug,
        categoryId: project.categoryId,
        coverImage: project.coverImage,
        coverAlt: project.coverAlt,
        description: project.description,
        client: project.client,
        art: project.art,
        tech: project.tech,
        projectDate: project.projectDate,
        featured: project.featured,
        published: project.published,
        images: project.images.map((img) => ({
          url: img.url,
          alt: img.alt,
          caption: img.caption,
        })),
      }}
    />
  );
}
