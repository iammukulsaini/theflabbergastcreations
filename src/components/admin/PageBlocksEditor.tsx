"use client";

import { useCallback, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Columns2,
  GripVertical,
  Image as ImageIcon,
  Images,
  Plus,
  Trash2,
  Type,
  Video,
} from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  MultiImageGalleryField,
  type GalleryDraftImage,
} from "@/components/admin/MultiImageGalleryField";

export type BlockType = "text" | "image" | "gallery" | "video" | "two-column";

export interface DraftBlock {
  uid: string;
  type: BlockType;
  data: Record<string, unknown>;
}

const BLOCK_TYPES: Array<{
  type: BlockType;
  label: string;
  Icon: typeof Type;
}> = [
  { type: "text", label: "Text", Icon: Type },
  { type: "image", label: "Image", Icon: ImageIcon },
  { type: "gallery", label: "Gallery", Icon: Images },
  { type: "video", label: "Video", Icon: Video },
  { type: "two-column", label: "Two Column", Icon: Columns2 },
];

function defaultBlockData(type: BlockType): Record<string, unknown> {
  switch (type) {
    case "text":
      return { heading: "", body: "" };
    case "image":
      return { url: "", alt: "", caption: "" };
    case "gallery":
      return { images: [] };
    case "video":
      return { title: "", url: "" };
    case "two-column":
      return {
        leftHeading: "",
        leftBody: "",
        rightImageUrl: "",
        rightImageAlt: "",
        rightBody: "",
      };
  }
}

export function PageBlocksEditor({
  blocks,
  onChange,
  folderPrefix = "pages",
}: {
  blocks: DraftBlock[];
  onChange: (blocks: DraftBlock[]) => void;
  folderPrefix?: string;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const addBlock = useCallback(
    (type: BlockType) => {
      const uid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `block-${blocks.length + 1}`;
      onChange([
        ...blocks,
        {
          uid,
          type,
          data: defaultBlockData(type),
        },
      ]);
    },
    [blocks, onChange]
  );

  const moveBlock = (from: number, to: number) => {
    if (to < 0 || to >= blocks.length || from === to) return;
    const copy = [...blocks];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChange(copy);
  };

  const updateBlockData = (uid: string, patch: Record<string, unknown>) => {
    onChange(
      blocks.map((b) =>
        b.uid === uid ? { ...b, data: { ...b.data, ...patch } } : b
      )
    );
  };

  const removeBlock = (uid: string) => {
    onChange(blocks.filter((b) => b.uid !== uid));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl text-[#f5f3ee]">
            Page Content Blocks ({blocks.length})
          </h2>
          <p className="text-xs text-[#a1a4a8]">
            Add, edit, and reorder content blocks for this page.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {BLOCK_TYPES.map(({ type, label, Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => addBlock(type)}
              className="inline-flex items-center gap-1.5 border border-white/15 bg-[#0a0a0a] px-3 py-1.5 text-xs text-[#f5f3ee] transition-colors hover:border-[#c69e50] hover:text-[#c69e50]"
            >
              <Plus className="h-3 w-3 text-[#c69e50]" />
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className="border border-dashed border-white/15 bg-[#0a0a0a] p-10 text-center text-sm text-[#a1a4a8]">
          No blocks yet. Choose a block type above to start building this page.
        </div>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, idx) => (
            <div
              key={block.uid}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => {
                if (dragIdx !== null) e.preventDefault();
              }}
              onDrop={(e) => {
                if (dragIdx !== null) {
                  e.preventDefault();
                  moveBlock(dragIdx, idx);
                  setDragIdx(null);
                }
              }}
              onDragEnd={() => setDragIdx(null)}
              className={`border bg-[#0e0e11] p-5 space-y-4 transition-colors ${
                dragIdx === idx
                  ? "border-[#c69e50] opacity-60"
                  : "border-white/10"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#c69e50]">
                  <GripVertical className="h-4 w-4 cursor-grab" />
                  <span>
                    #{idx + 1} &middot; {block.type}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBlock(idx, idx - 1)}
                    aria-label="Move block up"
                    className="p-1.5 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === blocks.length - 1}
                    onClick={() => moveBlock(idx, idx + 1)}
                    aria-label="Move block down"
                    className="p-1.5 text-[#a1a4a8] hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(block.uid)}
                    aria-label="Remove block"
                    className="p-1.5 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {block.type === "text" && (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={String(block.data.heading ?? "")}
                    onChange={(e) =>
                      updateBlockData(block.uid, { heading: e.target.value })
                    }
                    placeholder="Section heading (optional)"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                  <textarea
                    rows={5}
                    value={String(block.data.body ?? "")}
                    onChange={(e) =>
                      updateBlockData(block.uid, { body: e.target.value })
                    }
                    placeholder="Paragraph content..."
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                </div>
              )}

              {block.type === "image" && (
                <div className="space-y-3">
                  <ImageUploadField
                    label="Block Image"
                    value={String(block.data.url ?? "")}
                    onChange={(url) => updateBlockData(block.uid, { url })}
                    altValue={String(block.data.alt ?? "")}
                    onAltChange={(alt) => updateBlockData(block.uid, { alt })}
                    folder={folderPrefix}
                  />
                  <input
                    type="text"
                    value={String(block.data.caption ?? "")}
                    onChange={(e) =>
                      updateBlockData(block.uid, { caption: e.target.value })
                    }
                    placeholder="Caption (optional)"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-xs text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                </div>
              )}

              {block.type === "gallery" && (
                <MultiImageGalleryField
                  images={
                    Array.isArray(block.data.images)
                      ? (block.data.images as GalleryDraftImage[])
                      : []
                  }
                  onChange={(imgs) =>
                    updateBlockData(block.uid, { images: imgs })
                  }
                  folder={folderPrefix}
                />
              )}

              {block.type === "video" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={String(block.data.title ?? "")}
                    onChange={(e) =>
                      updateBlockData(block.uid, { title: e.target.value })
                    }
                    placeholder="Video title"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={String(block.data.url ?? "")}
                    onChange={(e) =>
                      updateBlockData(block.uid, { url: e.target.value })
                    }
                    placeholder="YouTube or Vimeo embed URL"
                    className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                  />
                </div>
              )}

              {block.type === "two-column" && (
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#a1a4a8]">
                      Left Column
                    </p>
                    <input
                      type="text"
                      value={String(block.data.leftHeading ?? "")}
                      onChange={(e) =>
                        updateBlockData(block.uid, {
                          leftHeading: e.target.value,
                        })
                      }
                      placeholder="Heading"
                      className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                    />
                    <textarea
                      rows={5}
                      value={String(block.data.leftBody ?? "")}
                      onChange={(e) =>
                        updateBlockData(block.uid, { leftBody: e.target.value })
                      }
                      placeholder="Left column text..."
                      className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#a1a4a8]">
                      Right Column (Image or Text)
                    </p>
                    <ImageUploadField
                      label="Right Image (leave empty to use text below)"
                      value={String(block.data.rightImageUrl ?? "")}
                      onChange={(url) =>
                        updateBlockData(block.uid, { rightImageUrl: url })
                      }
                      altValue={String(block.data.rightImageAlt ?? "")}
                      onAltChange={(alt) =>
                        updateBlockData(block.uid, { rightImageAlt: alt })
                      }
                      folder={folderPrefix}
                    />
                    <textarea
                      rows={3}
                      value={String(block.data.rightBody ?? "")}
                      onChange={(e) =>
                        updateBlockData(block.uid, {
                          rightBody: e.target.value,
                        })
                      }
                      placeholder="Right column text (used when no image is set)..."
                      className="w-full border border-white/15 bg-[#0a0a0a] px-3.5 py-2 text-sm text-[#f5f3ee] focus:border-[#c69e50] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
