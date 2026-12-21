"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

export function ProjectShareBar({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);

  const getUrl = () =>
    typeof window !== "undefined"
      ? `${window.location.origin}/portfolio/${slug}`
      : `${process.env.NEXT_PUBLIC_SITE_URL || "https://theflabbergastcreations.com"}/portfolio/${slug}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const shareUrl = encodeURIComponent(
    `${process.env.NEXT_PUBLIC_SITE_URL || "https://theflabbergastcreations.com"}/portfolio/${slug}`
  );
  const shareText = encodeURIComponent(
    `${title} — The Flabbergast Creations`
  );

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="mr-2 font-display text-lg text-[#100f17]">Share</span>

      <a
        href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Twitter"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-xs font-medium text-[#100f17] transition-colors hover:border-[#100f17] hover:bg-[#100f17] hover:text-white"
      >
        X
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-xs font-medium text-[#100f17] transition-colors hover:border-[#100f17] hover:bg-[#100f17] hover:text-white"
      >
        f
      </a>

      <a
        href={`mailto:?subject=${shareText}&body=${shareUrl}`}
        aria-label="Share via Email"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfddd7] bg-white text-[#100f17] transition-colors hover:border-[#100f17] hover:bg-[#100f17] hover:text-white"
      >
        <Mail className="h-3.5 w-3.5" />
      </a>

      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy link to clipboard"
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#dfddd7] bg-white px-3.5 text-xs text-[#100f17] transition-colors hover:border-[#100f17]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#c1994f]" />
            <span className="text-[#c1994f]">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  );
}
