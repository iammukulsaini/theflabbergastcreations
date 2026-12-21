import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateCategories(slug?: string) {
  revalidateTag("categories", "max");
  if (slug) {
    revalidateTag(`category-${slug}`, "max");
    revalidatePath(`/${slug}`);
  }
  revalidatePath("/");
  revalidatePath("/portfolios");
  revalidatePath("/sitemap.xml");
}

export function revalidateProjects(projectSlug?: string, categorySlug?: string) {
  revalidateTag("projects", "max");
  revalidateTag("categories", "max");
  if (projectSlug) {
    revalidateTag(`project-${projectSlug}`, "max");
    revalidatePath(`/portfolio/${projectSlug}`);
  }
  if (categorySlug) {
    revalidateTag(`category-${categorySlug}`, "max");
    revalidatePath(`/${categorySlug}`);
  }
  revalidatePath("/");
  revalidatePath("/portfolios");
  revalidatePath("/sitemap.xml");
}

export function revalidatePages(slug?: string) {
  revalidateTag("pages", "max");
  revalidateTag("navigation", "max");
  if (slug) {
    revalidateTag(`page-${slug}`, "max");
    revalidatePath(`/${slug}`);
  }
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

export function revalidateNavigation() {
  revalidateTag("navigation", "max");
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

export function revalidateSettings() {
  revalidateTag("site-settings", "max");
  revalidateTag("hero-slides", "max");
  revalidateTag("testimonials", "max");
  revalidateTag("client-logos", "max");
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about-us");
  revalidatePath("/contact-us");
}
