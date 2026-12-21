"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { slugify } from "@/lib/slugify";
import { useToast } from "@/components/admin/ToastProvider";
import {
  PageBlocksEditor,
  type BlockType,
  type DraftBlock,
} from "@/components/admin/PageBlocksEditor";

const pageFormSchema = z.object({
  title: z.string().trim().min(1, "Page title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  seoTitle: z.string().trim(),
  seoDescription: z.string().trim(),
  showInMenu: z.boolean(),
  published: z.boolean(),
});

type PageFormValues = z.infer<typeof pageFormSchema>;

export interface PageInitialData {
  id: string;
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  showInMenu: boolean;
  published: boolean;
  blocks: Array<{ id: string; type: string; data: string }>;
}

function parseBlock(raw: { id: string; type: string; data: string }): DraftBlock {
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(raw.data) as Record<string, unknown>;
  } catch {
    parsed = {};
  }
  return {
    uid: raw.id,
    type: raw.type as BlockType,
    data: parsed,
  };
}

export function PageForm({ initialData }: { initialData?: PageInitialData }) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEditing = Boolean(initialData);
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [blocks, setBlocks] = useState<DraftBlock[]>(
    initialData ? initialData.blocks.map(parseBlock) : []
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PageFormValues>({
    resolver: zodResolver(pageFormSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      slug: initialData?.slug ?? "",
      seoTitle: initialData?.seoTitle ?? "",
      seoDescription: initialData?.seoDescription ?? "",
      showInMenu: initialData?.showInMenu ?? false,
      published: initialData?.published ?? true,
    },
  });

  const pageSlugValue = useWatch({ control, name: "slug" });

  const onSubmit = async (values: PageFormValues) => {
    try {
      const url = isEditing
        ? `/api/admin/pages/${initialData!.id}`
        : "/api/admin/pages";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          blocks: blocks.map((b) => ({
            type: b.type,
            data: JSON.stringify(b.data),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save page", "error");
        return;
      }

      showToast(
        isEditing
          ? `Saved "${data.page.title}"`
          : `Created "${data.page.title}" (/${data.page.slug})`
      );
      router.push("/admin/pages");
      router.refresh();
    } catch {
      showToast("Network error saving page", "error");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/admin/pages"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#a1a4a8] hover:text-[#c69e50]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Pages</span>
        </Link>
        <h1 className="mt-3 font-display text-3xl text-[#f5f3ee] md:text-4xl">
          {isEditing ? `Edit "${initialData!.title}"` : "New Custom Page"}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="border border-white/10 bg-[#141416] p-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Page Title *
              </label>
              <input
                type="text"
                {...register("title", {
                  onChange: (e) => {
                    if (!slugTouched) {
                      setValue("slug", slugify(e.target.value), {
                        shouldValidate: true,
                      });
                    }
                  },
                })}
                placeholder="Wedding Packages"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                URL Slug *
              </label>
              <input
                type="text"
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                })}
                placeholder="wedding-packages"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
              {errors.slug && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.slug.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                SEO Title
              </label>
              <input
                type="text"
                {...register("seoTitle")}
                placeholder="Optional custom meta title"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                SEO Description
              </label>
              <input
                type="text"
                {...register("seoDescription")}
                placeholder="Optional meta description for search engines"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-8 border-t border-white/10 pt-4">
            <label className="flex items-center gap-3 text-sm text-[#d1d3d5] cursor-pointer">
              <input
                type="checkbox"
                {...register("published")}
                className="h-4 w-4 accent-[#c69e50]"
              />
              <span>Published (live at /[slug])</span>
            </label>

            <label className="flex items-center gap-3 text-sm text-[#d1d3d5] cursor-pointer">
              <input
                type="checkbox"
                {...register("showInMenu")}
                className="h-4 w-4 accent-[#c69e50]"
              />
              <span>Show in navigation menu</span>
            </label>
          </div>
        </div>

        <div className="border border-white/10 bg-[#141416] p-6">
          <PageBlocksEditor
            blocks={blocks}
            onChange={setBlocks}
            folderPrefix={`pages/${pageSlugValue || "custom"}`}
          />
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link
            href="/admin/pages"
            className="border border-white/15 px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#d1d3d5] hover:border-white/30"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 bg-[#c69e50] px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>{isEditing ? "Save Page" : "Create Page"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
