"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface AdminMenuItem {
  id: string;
  label: string;
  href: string;
  location: string;
  openInNewTab: boolean;
  visible: boolean;
  order: number;
}

const menuFormSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  href: z.string().trim().min(1, "URL / path is required"),
  location: z.enum(["header", "footer", "both"]),
  openInNewTab: z.boolean(),
  visible: z.boolean(),
});

type MenuFormValues = z.infer<typeof menuFormSchema>;

export function MenuManager({
  initialItems,
  quickSuggestions,
}: {
  initialItems: AdminMenuItem[];
  quickSuggestions: Array<{ label: string; href: string }>;
}) {
  const [items, setItems] = useState<AdminMenuItem[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMenuItem | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminMenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(menuFormSchema),
    defaultValues: {
      label: "",
      href: "/",
      location: "both",
      openInNewTab: false,
      visible: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({
      label: "",
      href: "/",
      location: "both",
      openInNewTab: false,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (item: AdminMenuItem) => {
    setEditing(item);
    reset({
      label: item.label,
      href: item.href,
      location:
        item.location === "header" || item.location === "footer"
          ? item.location
          : "both",
      openInNewTab: item.openInNewTab,
      visible: item.visible,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: MenuFormValues) => {
    try {
      const url = editing
        ? `/api/admin/menu/${editing.id}`
        : "/api/admin/menu";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save menu item", "error");
        return;
      }

      if (editing) {
        setItems((prev) =>
          prev.map((m) => (m.id === editing.id ? data.item : m))
        );
        showToast(`Updated "${data.item.label}"`);
      } else {
        setItems((prev) => [...prev, data.item]);
        showToast(`Added "${data.item.label}"`);
      }
      setModalOpen(false);
    } catch {
      showToast("Network error saving menu item", "error");
    }
  };

  const persistOrder = async (nextList: AdminMenuItem[]) => {
    setItems(nextList);
    try {
      const res = await fetch("/api/admin/menu/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextList.map((i) => i.id) }),
      });
      if (!res.ok) {
        showToast("Failed to save menu order", "error");
        return;
      }
      showToast("Menu order saved");
    } catch {
      showToast("Network error reordering menu", "error");
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const copy = [...items];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    void persistOrder(copy);
  };

  const toggleVisible = async (item: AdminMenuItem) => {
    const nextVisible = !item.visible;
    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visible: nextVisible }),
      });
      if (!res.ok) {
        showToast("Failed to update menu item", "error");
        return;
      }
      setItems((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, visible: nextVisible } : m
        )
      );
      showToast(
        `"${item.label}" ${nextVisible ? "shown in menu" : "hidden from menu"}`
      );
    } catch {
      showToast("Network error updating menu item", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/menu/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Failed to remove menu item", "error");
        return;
      }
      setItems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast(`Removed "${deleteTarget.label}"`);
      setDeleteTarget(null);
    } catch {
      showToast("Network error removing menu item", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Site Navigation
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Navigation Menu
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Add, remove, and drag-to-reorder links in the site header, slide-over
            drawer, and footer.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 bg-[#c69e50] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Menu Link</span>
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => {
              if (dragIdx !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              if (dragIdx !== null) {
                e.preventDefault();
                moveItem(dragIdx, idx);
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
            <div className="flex items-center gap-3 min-w-0">
              <GripVertical className="hidden sm:block h-5 w-5 shrink-0 cursor-grab text-[#a1a4a8] hover:text-[#c69e50]" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-xl text-[#f5f3ee]">
                    {item.label}
                  </p>
                  <span className="border border-white/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#c69e50]">
                    {item.location}
                  </span>
                </div>
                <p className="text-xs text-[#a1a4a8] truncate">{item.href}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => toggleVisible(item)}
                title={item.visible ? "Hide item" : "Show item"}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] ${
                  item.visible
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-white/15 text-[#a1a4a8]"
                }`}
              >
                {item.visible ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
                <span>{item.visible ? "Visible" : "Hidden"}</span>
              </button>

              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveItem(idx, idx - 1)}
                aria-label={`Move ${item.label} up`}
                className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveItem(idx, idx + 1)}
                aria-label={`Move ${item.label} down`}
                className="border border-white/10 p-2 text-[#a1a4a8] hover:border-white/30 hover:text-white disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                aria-label={`Remove ${item.label}`}
                className="border border-white/15 p-2 text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? "Edit menu link" : "Add menu link"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg border border-white/15 bg-[#141416] p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl text-[#f5f3ee]">
                {editing ? `Edit "${editing.label}"` : "Add Menu Link"}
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

            {!editing && quickSuggestions.length > 0 && (
              <div className="mb-5">
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[#a1a4a8]">
                  Quick Fill from Existing Category / Page
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const match = quickSuggestions.find(
                      (q) => q.href === e.target.value
                    );
                    if (match) {
                      setValue("label", match.label, { shouldValidate: true });
                      setValue("href", match.href, { shouldValidate: true });
                    }
                  }}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3 py-2 text-xs text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                >
                  <option value="">-- Choose a page or category --</option>
                  {quickSuggestions.map((s) => (
                    <option key={s.href} value={s.href}>
                      {s.label} ({s.href})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Label *
                </label>
                <input
                  type="text"
                  {...register("label")}
                  placeholder="Wedding"
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                />
                {errors.label && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.label.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  URL / Path *
                </label>
                <input
                  type="text"
                  {...register("href")}
                  placeholder="/wedding or https://..."
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                />
                {errors.href && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.href.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                  Placement
                </label>
                <select
                  {...register("location")}
                  className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                >
                  <option value="both">Header &amp; Footer</option>
                  <option value="header">Header Only</option>
                  <option value="footer">Footer Only</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2.5 text-sm text-[#d1d3d5] cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("visible")}
                    className="h-4 w-4 accent-[#c69e50]"
                  />
                  <span>Visible</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-[#d1d3d5] cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("openInNewTab")}
                    className="h-4 w-4 accent-[#c69e50]"
                  />
                  <span>Open in new tab</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#d1d3d5]"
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
                  <span>{editing ? "Save Changes" : "Add Item"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove "${deleteTarget?.label ?? ""}" from menu?`}
        description="This removes the navigation link from the public menu (the underlying page or category itself is not deleted)."
        confirmLabel="Remove"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
