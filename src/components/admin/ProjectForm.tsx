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
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  MultiImageGalleryField,
  type GalleryDraftImage,
} from "@/components/admin/MultiImageGalleryField";

const projectFormSchema = z.object({
  title: z.string().trim().min(1, "Project title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  categoryId: z.string().trim().min(1, "Please select a category"),
  coverImage: z.string().trim(),
  coverAlt: z.string().trim(),
  description: z.string().trim(),
  client: z.string().trim(),
  art: z.string().trim(),
  tech: z.string().trim(),
  projectDate: z.string().trim(),
  featured: z.boolean(),
  published: z.boolean(),
});

type ProjectFormValues = z.infer<typeof projectFormSchema>;

export interface ProjectInitialData {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  coverImage: string;
  coverAlt: string;
  description: string;
  client: string;
  art: string;
  tech: string;
  projectDate: string;
  featured: boolean;
  published: boolean;
  images: GalleryDraftImage[];
}

export function ProjectForm({
  categories,
  initialData,
}: {
  categories: Array<{ id: string; name: string; slug: string }>;
  initialData?: ProjectInitialData;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEditing = Boolean(initialData);
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [galleryImages, setGalleryImages] = useState<GalleryDraftImage[]>(
    initialData?.images ?? []
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      slug: initialData?.slug ?? "",
      categoryId: initialData?.categoryId ?? categories[0]?.id ?? "",
      coverImage: initialData?.coverImage ?? "",
      coverAlt: initialData?.coverAlt ?? "",
      description: initialData?.description ?? "",
      client: initialData?.client ?? "",
      art: initialData?.art ?? "",
      tech: initialData?.tech ?? "",
      projectDate: initialData?.projectDate ?? "",
      featured: initialData?.featured ?? false,
      published: initialData?.published ?? true,
    },
  });

  const coverImageValue = useWatch({ control, name: "coverImage" });
  const coverAltValue = useWatch({ control, name: "coverAlt" });
  const categoryIdValue = useWatch({ control, name: "categoryId" });
  const slugValue = useWatch({ control, name: "slug" });
  const selectedCategorySlug =
    categories.find((c) => c.id === categoryIdValue)?.slug || "uncategorized";
  const uploadFolder = `${selectedCategorySlug}/${slugValue || "draft"}`;

  const onSubmit = async (values: ProjectFormValues) => {
    try {
      const url = isEditing
        ? `/api/admin/projects/${initialData!.id}`
        : "/api/admin/projects";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          images: galleryImages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save project", "error");
        return;
      }

      showToast(
        isEditing
          ? `Saved "${data.project.title}"`
          : `Created "${data.project.title}"`
      );
      router.push("/admin/projects");
      router.refresh();
    } catch {
      showToast("Network error saving project", "error");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#a1a4a8] hover:text-[#c69e50]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </Link>
        <h1 className="mt-3 font-display text-3xl text-[#f5f3ee] md:text-4xl">
          {isEditing ? `Edit "${initialData!.title}"` : "New Project"}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="border border-white/10 bg-[#141416] p-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Project Title *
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
                placeholder="Aarav & Meera"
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
                placeholder="aarav-meera"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
              {errors.slug && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.slug.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Category *
              </label>
              <select
                {...register("categoryId")}
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Date
              </label>
              <input
                type="text"
                {...register("projectDate")}
                placeholder="December, 2024"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Cover Image"
            value={coverImageValue}
            onChange={(url) => setValue("coverImage", url)}
            altValue={coverAltValue}
            onAltChange={(alt) => setValue("coverAlt", alt)}
            folder={uploadFolder}
          />

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
              Description
            </label>
            <textarea
              rows={4}
              {...register("description")}
              placeholder="Write the story behind this project..."
              className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Client
              </label>
              <input
                type="text"
                {...register("client")}
                placeholder="Couple or Brand Name"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Art Direction
              </label>
              <input
                type="text"
                {...register("art")}
                placeholder="Editorial Wedding Photography"
                className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2.5 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
                Tech / Gear
              </label>
              <input
                type="text"
                {...register("tech")}
                placeholder="Full-Frame Primes, Natural Light"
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
              <span>Published (visible on public site)</span>
            </label>

            <label className="flex items-center gap-3 text-sm text-[#d1d3d5] cursor-pointer">
              <input
                type="checkbox"
                {...register("featured")}
                className="h-4 w-4 accent-[#c69e50]"
              />
              <span>Featured on Home</span>
            </label>
          </div>
        </div>

        <div className="border border-white/10 bg-[#141416] p-6">
          <MultiImageGalleryField
            images={galleryImages}
            onChange={setGalleryImages}
            folder={uploadFolder}
          />
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link
            href="/admin/projects"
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
                <span>{isEditing ? "Save Project" : "Create Project"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
