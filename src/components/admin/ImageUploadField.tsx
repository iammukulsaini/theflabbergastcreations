"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  altValue?: string;
  onAltChange?: (alt: string) => void;
  folder?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  altValue,
  onAltChange,
  folder = "portfolio",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Upload failed", "error");
        return;
      }

      onChange(data.url);
      showToast(`Image uploaded (${data.storage || "storage"})`);
    } catch {
      showToast("Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
        {label}
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* Thumbnail Preview */}
        <div className="relative h-32 w-44 shrink-0 overflow-hidden border border-white/15 bg-[#0a0a0a]">
          {value ? (
            <>
              <Image
                src={value}
                alt={altValue || label}
                fill
                sizes="176px"
                className="object-cover"
                unoptimized={value.startsWith("/uploads/")}
              />
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[#666970]">
              No image
            </div>
          )}
        </div>

        {/* Upload Button + URL Input + Alt Text */}
        <div className="flex-1 space-y-2.5 min-w-0">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 border border-[#c69e50]/60 bg-[#c69e50]/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#c69e50] transition-colors hover:bg-[#c69e50] hover:text-[#0a0a0a] disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                </>
              )}
            </button>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste image URL (https://... or /uploads/...)"
            className="w-full border border-white/15 bg-[#0a0a0a] px-3 py-2 text-xs text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
          />

          {onAltChange && (
            <input
              type="text"
              value={altValue ?? ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Alt text for SEO & accessibility"
              className="w-full border border-white/15 bg-[#0a0a0a] px-3 py-2 text-xs text-[#f5f3ee] placeholder:text-[#666970] focus:border-[#c69e50] focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
