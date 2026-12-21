"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface AdminPageItem {
  id: string;
  title: string;
  slug: string;
  showInMenu: boolean;
  published: boolean;
  _count: { blocks: number };
}

export function PagesManager({
  initialPages,
}: {
  initialPages: AdminPageItem[];
}) {
  const [pages, setPages] = useState<AdminPageItem[]>(initialPages);
  const [deleteTarget, setDeleteTarget] = useState<AdminPageItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const togglePublished = async (page: AdminPageItem) => {
    const nextPublished = !page.published;
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: nextPublished }),
      });
      if (!res.ok) {
        showToast("Failed to update page status", "error");
        return;
      }
      setPages((prev) =>
        prev.map((p) =>
          p.id === page.id ? { ...p, published: nextPublished } : p
        )
      );
      showToast(
        `"${page.title}" ${nextPublished ? "published" : "moved to draft"}`
      );
    } catch {
      showToast("Network error updating page", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pages/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Failed to delete page", "error");
        return;
      }
      setPages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch {
      showToast("Network error deleting page", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Block Builder
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Custom Pages
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Create custom pages with text, image, gallery, video, and two-column
            blocks at <code className="text-[#c69e50]">/[slug]</code>.
          </p>
        </div>

        <Link
          href="/admin/pages/new"
          className="inline-flex items-center justify-center gap-2 bg-[#c69e50] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d]"
        >
          <Plus className="h-4 w-4" />
          <span>New Page</span>
        </Link>
      </div>

      <div className="space-y-3">
        {pages.map((page) => (
          <div
            key={page.id}
            className="flex flex-col gap-4 border border-white/10 bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl text-[#f5f3ee]">
                  {page.title}
                </h2>
                {page.showInMenu && (
                  <span className="border border-[#c69e50]/40 bg-[#c69e50]/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#c69e50]">
                    In Menu
                  </span>
                )}
              </div>
              <p className="text-xs text-[#a1a4a8]">
                /{page.slug} &middot; {page._count.blocks}{" "}
                {page._count.blocks === 1 ? "block" : "blocks"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => togglePublished(page)}
                className={`border px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  page.published
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                }`}
              >
                {page.published ? "Published" : "Draft"}
              </button>

              {page.published && (
                <Link
                  href={`/${page.slug}`}
                  target="_blank"
                  aria-label={`View /${page.slug}`}
                  className="border border-white/10 p-2 text-[#d1d3d5] hover:border-[#c69e50] hover:text-[#c69e50]"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}

              <Link
                href={`/admin/pages/${page.id}`}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Link>

              <button
                type="button"
                onClick={() => setDeleteTarget(page)}
                aria-label={`Delete ${page.title}`}
                className="border border-white/15 p-2 text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {pages.length === 0 && (
          <div className="border border-white/10 bg-[#141416] p-10 text-center text-sm text-[#a1a4a8]">
            No custom pages yet. Click &ldquo;New Page&rdquo; to create one.
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ""}"?`}
        description="This permanently deletes the page, all of its blocks, and removes its link from the menu."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
