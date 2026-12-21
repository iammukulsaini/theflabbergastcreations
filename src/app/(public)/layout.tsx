import { MotionConfig } from "framer-motion";
import { getNavigationMenu, getSiteSettings } from "@/lib/site-data";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollToTop } from "@/components/layout/ScrollToTop";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menuItems] = await Promise.all([
    getSiteSettings(),
    getNavigationMenu(),
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded bg-[#c1994f] px-4 py-2 text-sm font-medium text-white"
      >
        Skip to content
      </a>
      <SiteHeader settings={settings} menuItems={menuItems} />
      <main id="main-content" className="flex-1 bg-[#f7f5f1] text-[#7d7d84]">
        {children}
      </main>
      <SiteFooter settings={settings} menuItems={menuItems} />
      <ScrollToTop />
    </MotionConfig>
  );
}
