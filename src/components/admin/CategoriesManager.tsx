"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { slugify } from "@/lib/slugify";
import { useToast } from "@/components/admin/ToastProvider";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export interface AdminCategoryItem {
  id: string;
  name: string;
  slug: string;
  coverImage: string;
  coverAlt: string;
  description: string;
  visibleInMenu: boolean;
  order: number;
  _count: { projects: number };
}

const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  coverImage: z.string().trim(),
  coverAlt: z.string().trim(),
  description: z.string().trim(),
  visibleInMenu: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: AdminCategoryItem[];
}) {
  const [categories, setCategories] =
    useState<AdminCategoryItem[]>(initialCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      coverImage: "",
      coverAlt: "",
      description: "",
      visibleInMenu: true,
    },
  });

  const coverImageValue = useWatch({ control, name: "coverImage" });
  const coverAltValue = useWatch({ control, name: "coverAlt" });
  const slugValue = useWatch({ control, name: "slug" });

  const openCreate = () => {
    setEditing(null);
    setSlugTouched(false);
    reset({
      name: "",
      slug: "",
      coverImage: "",
      coverAlt: "",
      description: "",
      visibleInMenu: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: AdminCategoryItem) => {
    setEditing(cat);
    setSlugTouched(true);
    reset({
      name: cat.name,
      slug: cat.slug,
      coverImage: cat.coverImage,
      coverAlt: cat.coverAlt,
      description: cat.description,
      visibleInMenu: cat.visibleInMenu,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save category", "error");
        return;
      }

      if (editing) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editing.id ? data.category : c))
        );
        showToast(`Updated "${data.category.name}"`);
      } else {
        setCategories((prev) => [...prev, data.category]);
        showToast(
          `Created "${data.category.name}" (live at /${data.category.slug})`
        );
      }
      setModalOpen(false);
    } catch {
      showToast("Network error while saving category", "error");
    }
  };

  const persistOrder = async (nextList: AdminCategoryItem[]) => {
    setCategories(nextList);
    try {
      const res = await fetch("/api/admin/categories/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextList.map((c) => c.id) }),
      });
      if (!res.ok) {
        showToast("Failed to save category order", "error");
        return;
      }
      showToast("Category order saved");
    } catch {
      showToast("Failed to save category order", "error");
    }
  };

  const moveCategory = (from: number, to: number) => {
    if (to < 0 || to >= categories.length || from === to) return;
    const copy = [...categories];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    void persistOrder(copy);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to delete category", "error");
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch {
      showToast("Network error deleting category", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Portfolio Structure
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Categories
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Drag rows to reorder. Every category automatically publishes its own
            page at <code className="text-[#c69e50]">/[slug]</code>, appears in
            the home gallery, and appears on{" "}
            <code className="text-[#c69e50]">/portfolios</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 bg-[#c69e50] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d]"
        >
          <Plus className="h-4 w-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Category List */}
      <div className="space-y-3">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => {
              if (dragIdx !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              if (dragIdx !== null) {
                e.preventDefault();
                moveCategory(dragIdx, idx);
                setDragIdx(null);
              }
            }}
            onDragEnd={() => setDragIdx(null)}
            className={`flex flex-col gap-4 border bg-[#141416] p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
              dragIdx === idx
                ? "border-[#c69e50] opacity-60"
                : "border-white/10 hover:border-white/20"
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              <span
                title="Drag to reorder"
                className="hidden sm:inline-flex cursor-grab text-[#a1a4a8] hover:text-[#c69e50]"
              >
                <GripVertical className="h-5 w-5" />
              </span>

              <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-white/10 bg-[#0a0a0a]">
                {cat.coverImage ? (
                  <Image
                    src={cat.coverImage}
                    alt={cat.coverAlt || cat.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                    unoptimized={cat.coverImage.startsWith("/uploads/")}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] text-[#666970]">
                    No Cover
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl text-[#f5f3ee] truncate">
                    {cat.name}
                  </h2>
                  <span
                    className={`border px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                      cat.visibleInMenu
                        ? "border-[#c69e50]/40 bg-[#c69e50]/10 text-[#c69e50]"
                        : "border-white/15 text-[#a1a4a8]"
                    }`}
                  >
                    {cat.visibleInMenu ? "Menu Visible" : "Hidden"}
                  </span>
                </div>
                <p className="text-xs text-[#a1a4a8] truncate">
                  /{cat.slug} &middot; {cat._count.projects}{" "}
                  {cat._count.projects === 1 ? "project" : "projects"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveCategory(idx, idx - 1)}
                aria-label={`Move ${cat.name} up`}
                className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={idx === categories.length - 1}
                onClick={() => moveCategory(idx, idx + 1)}
                aria-label={`Move ${cat.name} down`}
                className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>

              <Link
                href={`/${cat.slug}`}
                target="_blank"
                aria-label={`View /${cat.slug}`}
                className="border border-white/10 p-2 text-[#d1d3d5] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                aria-label={`Delete ${cat.name}`}
                className="border border-white/15 p-2 text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="border border-white/10 bg-[#141416] p-10 text-center text-sm text-[#a1a4a8]">
            No categories yet. Click &ldquo;New Category&rdquo; to create one.
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit category" : "New category"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="my-8 w-full max-w-2xl border border-white/15 bg-[#141416] p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl text-[#f5f3ee]">
                {editing ? `Edit "${editing.name}"` : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="text-[#a1a4a8] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                    Name *
                  </label>
                  <input
                    type="text"
                    {...register("name", {
                      onChange: (e) => {
                        if (!slugTouched) {
                          setValue("slug", slugify(e.target.value), {
                            shouldValidate: true,
                          });
                        }
                      },
                    })}
                    placeholder="Destination Weddings"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                    Slug *
                  </label>
                  <input
                    type="text"
                    {...register("slug", {
                      onChange: () => setSlugTouched(true),
                    })}
                    placeholder="destination-weddings"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.slug.message}
                    </p>
                  )}
                </div>
              </div>

              <ImageUploadField
                label="Cover Image"
                value={coverImageValue}
                onChange={(url) => setValue("coverImage", url)}
                altValue={coverAltValue}
                onAltChange={(alt) => setValue("coverAlt", alt)}
                folder={slugValue || "categories"}
              />

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Description
                </label>
                <textarea
                  rows={3}
                  {...register("description")}
                  placeholder="Short editorial description shown in category metadata..."
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-[#d1d3d5] cursor-pointer">
                <input
                  type="checkbox"
                  {...register("visibleInMenu")}
                  className="h-4 w-4 accent-[#c69e50]"
                />
                <span>Visible in navigation / gallery</span>
              </label>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#d1d3d5] hover:border-white/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 bg-[#c69e50] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] hover:bg-[#b78d3d] disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>{editing ? "Save Changes" : "Create Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ""}"?`}
        description={
          deleteTarget && deleteTarget._count.projects > 0
            ? `This category currently contains ${deleteTarget._count.projects} project(s). Deleting it will permanently remove the category and its projects.`
            : "This action permanently removes the category and its /[slug] route."
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
