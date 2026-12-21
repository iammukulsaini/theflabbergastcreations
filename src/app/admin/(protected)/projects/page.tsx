import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProjectsManager } from "@/components/admin/ProjectsManager";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function AdminProjectsPage() {
  const [projects, categories] = await Promise.all([
    prisma.project.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { images: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <ProjectsManager initialProjects={projects} categories={categories} />
  );
}
