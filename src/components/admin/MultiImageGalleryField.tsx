"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";

export interface GalleryDraftImage {
  url: string;
  alt: string;
  caption: string;
}

interface MultiImageGalleryFieldProps {
  images: GalleryDraftImage[];
  onChange: (images: GalleryDraftImage[]) => void;
  folder?: string;
}

export function MultiImageGalleryField({
  images,
  onChange,
  folder = "projects",
}: MultiImageGalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const { showToast } = useToast();

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadingCount((c) => c + files.length);
    const uploadedItems: GalleryDraftImage[] = [];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          uploadedItems.push({
            url: data.url,
            alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            caption: "",
          });
        } else {
          showToast(data.error || `Failed uploading ${file.name}`, "error");
        }
      } catch {
        showToast(`Failed uploading ${file.name}`, "error");
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }

    if (uploadedItems.length > 0) {
      onChange([...images, ...uploadedItems]);
      showToast(`Uploaded ${uploadedItems.length} gallery image(s)`);
    }
  };

  const addByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange([...images, { url: trimmed, alt: "", caption: "" }]);
    setUrlInput("");
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const copy = [...images];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChange(copy);
  };

  const updateItem = (idx: number, patch: Partial<GalleryDraftImage>) => {
    const copy = images.map((img, i) => (i === idx ? { ...img, ...patch } : img));
    onChange(copy);
  };

  const removeItem = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
          Project Gallery Images ({images.length}) — Drag to Reorder
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={uploadingCount > 0}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 bg-[#c69e50] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0a0a0a] transition-colors hover:bg-[#b78d3d] disabled:opacity-60"
          >
            {uploadingCount > 0 ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Uploading ({uploadingCount})...</span>
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photos</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dropzone + Quick URL Add */}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
          }
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files?.length > 0) {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }
        }}
        className="flex flex-col gap-3 border border-dashed border-white/20 bg-[#0a0a0a] p-4 sm:flex-row sm:items-center"
      >
        <p className="text-xs text-[#a1a4a8] flex-1">
          Drop multiple images here or click &ldquo;Upload Photos&rdquo;. Or add
          an existing image URL:
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addByUrl();
              }
            }}
            placeholder="https://..."
            className="w-48 sm:w-64 border border-white/15 bg-[#141416] px-3 py-1.5 text-xs text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
          />
          <button
            type="button"
            onClick={addByUrl}
            className="inline-flex items-center gap-1 border border-white/20 px-3 py-1.5 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Draggable Gallery Grid */}
      {images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                if (dragIndex !== null) e.preventDefault();
              }}
              onDrop={(e) => {
                if (dragIndex !== null) {
                  e.preventDefault();
                  moveItem(dragIndex, idx);
                  setDragIndex(null);
                }
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`border bg-[#0e0e11] p-3 transition-colors ${
                dragIndex === idx
                  ? "border-[#c69e50] opacity-60"
                  : "border-white/10 hover:border-white/25"
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-xs text-[#a1a4a8]">
                <span className="inline-flex items-center gap-1.5 cursor-grab">
                  <GripVertical className="h-3.5 w-3.5 text-[#c69e50]" />
                  <span>#{idx + 1}</span>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    aria-label="Move image earlier"
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    aria-label="Move image later"
                    className="p-1 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label="Remove gallery image"
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141416] mb-2.5">
                <Image
                  src={img.url}
                  alt={img.alt || `Gallery frame ${idx + 1}`}
                  fill
                  sizes="300px"
                  className="object-cover"
                  unoptimized={img.url.startsWith("/uploads/")}
                />
              </div>

              <div className="space-y-1.5">
                <input
                  type="text"
                  value={img.alt}
                  onChange={(e) => updateItem(idx, { alt: e.target.value })}
                  placeholder="Alt text"
                  className="w-full border border-white/10 bg-[#141416] px-2.5 py-1.5 text-xs text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
                />
                <input
                  type="text"
                  value={img.caption}
                  onChange={(e) => updateItem(idx, { caption: e.target.value })}
                  placeholder="Optional caption"
                  className="w-full border border-white/10 bg-[#141416] px-2.5 py-1.5 text-xs text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
