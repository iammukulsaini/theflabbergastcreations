const RESERVED_SLUGS = new Set([
  "about-us",
  "portfolios",
  "contact-us",
  "portfolio",
  "admin",
  "api",
  "uploads",
  "_next",
]);

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase().trim());
}
