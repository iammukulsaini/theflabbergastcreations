"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface AdminProjectItem {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  coverAlt: string;
  featured: boolean;
  published: boolean;
  order: number;
  projectDate: string;
  category: { id: string; name: string; slug: string };
  _count: { images: number };
}

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export function ProjectsManager({
  initialProjects,
  categories,
}: {
  initialProjects: AdminProjectItem[];
  categories: CategoryOption[];
}) {
  const [projects, setProjects] = useState<AdminProjectItem[]>(initialProjects);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const isFiltered = categoryFilter !== "all" || search.trim() !== "";

  const visibleProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== "all" && p.category.id !== categoryFilter) {
        return false;
      }
      if (q && !p.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projects, categoryFilter, search]);

  const persistOrder = async (nextList: AdminProjectItem[]) => {
    setProjects(nextList);
    try {
      const res = await fetch("/api/admin/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextList.map((p) => p.id) }),
      });
      if (!res.ok) {
        showToast("Failed to save project order", "error");
        return;
      }
      showToast("Project order saved");
    } catch {
      showToast("Failed to save project order", "error");
    }
  };

  const moveProject = (from: number, to: number) => {
    if (isFiltered) return;
    if (to < 0 || to >= projects.length || from === to) return;
    const copy = [...projects];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    void persistOrder(copy);
  };

  const toggleFlag = async (
    project: AdminProjectItem,
    field: "published" | "featured"
  ) => {
    const nextValue = !project[field];
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      if (!res.ok) {
        showToast("Failed to update project", "error");
        return;
      }
      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, [field]: nextValue } : p
        )
      );
      showToast(
        field === "published"
          ? `${project.title} ${nextValue ? "published" : "moved to draft"}`
          : `${project.title} ${nextValue ? "featured" : "unfeatured"}`
      );
    } catch {
      showToast("Network error updating project", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Failed to delete project", "error");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch {
      showToast("Network error deleting project", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Portfolio Stories
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Projects
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Manage photo projects, galleries, featured status, and publish
            state.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center justify-center gap-2 bg-[#c69e50] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d]"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a4a8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full border border-white/15 bg-[#141416] py-2 pl-9 pr-3 text-sm text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-white/15 bg-[#141416] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
        >
          <option value="all">All Categories ({projects.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {isFiltered && (
        <p className="text-xs text-[#a1a4a8]">
          Clear filters to drag-and-drop reorder all projects.
        </p>
      )}

      {/* Projects List */}
      <div className="space-y-3">
        {visibleProjects.map((project, idx) => (
          <div
            key={project.id}
            draggable={!isFiltered}
            onDragStart={() => !isFiltered && setDragIdx(idx)}
            onDragOver={(e) => {
              if (!isFiltered && dragIdx !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              if (!isFiltered && dragIdx !== null) {
                e.preventDefault();
                moveProject(dragIdx, idx);
                setDragIdx(null);
              }
            }}
            onDragEnd={() => setDragIdx(null)}
            className={`flex flex-col gap-4 border bg-[#141416] p-4 lg:flex-row lg:items-center lg:justify-between transition-colors ${
              dragIdx === idx
                ? "border-[#c69e50] opacity-60"
                : "border-white/10 hover:border-white/20"
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              {!isFiltered && (
                <span
                  title="Drag to reorder"
                  className="hidden sm:inline-flex cursor-grab text-[#a1a4a8] hover:text-[#c69e50]"
                >
                  <GripVertical className="h-5 w-5" />
                </span>
              )}

              <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-white/10 bg-[#0a0a0a]">
                {project.coverImage ? (
                  <Image
                    src={project.coverImage}
                    alt={project.coverAlt || project.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                    unoptimized={project.coverImage.startsWith("/uploads/")}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-[#666970]">
                    No Cover
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <h2 className="font-display text-xl text-[#f5f3ee] truncate">
                  {project.title}
                </h2>
                <p className="text-xs text-[#a1a4a8] truncate">
                  {project.category.name} &middot; {project._count.images}{" "}
                  {project._count.images === 1 ? "photo" : "photos"}
                  {project.projectDate ? ` · ${project.projectDate}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => toggleFlag(project, "featured")}
                title="Toggle featured"
                className={`inline-flex items-center gap-1 border px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  project.featured
                    ? "border-[#c69e50]/50 bg-[#c69e50]/15 text-[#c69e50]"
                    : "border-white/15 text-[#a1a4a8] hover:text-white"
                }`}
              >
                <Star className="h-3 w-3" />
                <span>{project.featured ? "Featured" : "Standard"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFlag(project, "published")}
                className={`border px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  project.published
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                }`}
              >
                {project.published ? "Published" : "Draft"}
              </button>

              {!isFiltered && (
                <>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveProject(idx, idx - 1)}
                    aria-label={`Move ${project.title} up`}
                    className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === projects.length - 1}
                    onClick={() => moveProject(idx, idx + 1)}
                    aria-label={`Move ${project.title} down`}
                    className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </>
              )}

              <Link
                href={`/portfolio/${project.slug}`}
                target="_blank"
                aria-label={`View ${project.title}`}
                className="border border-white/10 p-2 text-[#d1d3d5] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>

              <Link
                href={`/admin/projects/${project.id}`}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Link>

              <button
                type="button"
                onClick={() => setDeleteTarget(project)}
                aria-label={`Delete ${project.title}`}
                className="border border-white/15 p-2 text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {visibleProjects.length === 0 && (
          <div className="border border-white/10 bg-[#141416] p-10 text-center text-sm text-[#a1a4a8]">
            No projects match your filter.
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ""}"?`}
        description="This permanently removes the project and all of its gallery image records."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
