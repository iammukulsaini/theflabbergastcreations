"use client";

export function CurrentYear({ fallbackYear = 2026 }: { fallbackYear?: number }) {
  const year =
    typeof window !== "undefined" ? new Date().getFullYear() : fallbackYear;
  return <span suppressHydrationWarning>{year}</span>;
}
