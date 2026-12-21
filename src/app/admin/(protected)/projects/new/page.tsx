import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata: Metadata = {
  title: "New Project",
};

export default async function NewProjectPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, slug: true },
  });

  return <ProjectForm categories={categories} />;
}
