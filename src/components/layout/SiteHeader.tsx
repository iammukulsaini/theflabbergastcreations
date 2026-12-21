"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X, Search } from "lucide-react";
import type { NavMenuItem, SiteSettingsData } from "@/lib/site-data";

interface SiteHeaderProps {
  settings: SiteSettingsData;
  menuItems: NavMenuItem[];
}

export function SiteHeader({ settings, menuItems }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [openAtPathname, setOpenAtPathname] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const drawerOpen = openAtPathname === pathname;

  const headerLinks = menuItems.filter(
    (item) => item.location === "header" || item.location === "both"
  );

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAtPathname(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const socials = [
    { label: "Facebook", href: settings.facebookUrl },
    { label: "Twitter", href: settings.twitterUrl },
    { label: "Instagram", href: settings.instagramUrl },
    { label: "YouTube", href: settings.youtubeUrl },
  ].filter((s) => Boolean(s.href && s.href.trim() && s.href !== "#"));

  return (
    <>
      <header
        className={
          isHome
            ? "absolute top-0 left-0 right-0 z-30 bg-transparent py-6 px-6 md:px-14"
            : "relative z-30 bg-[#f7f5f1] py-6 px-6 md:px-14"
        }
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between">
          {/* Left Cluster: Logo + Left-of-Center Nav */}
          <div className="flex items-center gap-12 lg:gap-20">
            <Link
              href="/"
              aria-label={`${settings.siteTitle} — Home`}
              className="shrink-0"
            >
              {settings.logoUrl && !logoError ? (
                <div className="relative h-10 w-16 md:h-11 md:w-20">
                  <Image
                    src={settings.logoUrl}
                    alt={settings.logoAlt || settings.siteTitle}
                    fill
                    sizes="80px"
                    priority
                    onError={() => setLogoError(true)}
                    className={`object-contain object-left ${
                      isHome ? "brightness-0 invert" : ""
                    }`}
                  />
                </div>
              ) : (
                <span
                  className={`font-display text-2xl font-semibold tracking-wider ${
                    isHome ? "text-white" : "text-[#100f17]"
                  }`}
                >
                  TFC
                </span>
              )}
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-8 lg:gap-10"
            >
              {headerLinks.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    className={`relative pb-1 font-display text-[17px] tracking-wide transition-colors ${
                      isHome
                        ? "text-white hover:text-white/80"
                        : "text-[#100f17] hover:text-[#c1994f]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`absolute bottom-0 left-0 h-[1px] transition-all duration-300 ${
                        isHome ? "bg-white" : "bg-[#100f17]"
                      } ${active ? "w-full" : "w-0"}`}
                    />
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Cluster: Portfolio Quick Search Icon + 9-Dots Slide-Over Trigger */}
          <div className="flex items-center gap-5">
            <Link
              href="/portfolios"
              aria-label="Browse portfolios"
              className={`p-1.5 transition-opacity hover:opacity-75 ${
                isHome ? "text-white" : "text-[#100f17]"
              }`}
            >
              <Search className="h-[19px] w-[19px] stroke-[1.6]" />
            </Link>

            <button
              type="button"
              onClick={() => setOpenAtPathname(pathname)}
              aria-label="Open studio drawer"
              aria-expanded={drawerOpen}
              aria-controls="studio-drawer"
              className={`p-1.5 transition-opacity hover:opacity-75 ${
                isHome ? "text-white" : "text-[#100f17]"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 21 21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="2.5" cy="2.5" r="1.75" />
                <circle cx="10.5" cy="2.5" r="1.75" />
                <circle cx="18.5" cy="2.5" r="1.75" />
                <circle cx="2.5" cy="10.5" r="1.75" />
                <circle cx="10.5" cy="10.5" r="1.75" />
                <circle cx="18.5" cy="10.5" r="1.75" />
                <circle cx="2.5" cy="18.5" r="1.75" />
                <circle cx="10.5" cy="18.5" r="1.75" />
                <circle cx="18.5" cy="18.5" r="1.75" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Right Slide-Over Cream Drawer matching #popup-1 on live site */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpenAtPathname(null)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]"
          >
            <motion.aside
              id="studio-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Studio menu and contact information"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-full max-w-[390px] flex-col justify-between bg-[#f7f5f1] p-8 md:p-10 text-[#100f17] shadow-2xl overflow-y-auto"
            >
              {/* Top: Logo & Circular Close Button */}
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setOpenAtPathname(null)}
                  className="shrink-0"
                >
                  {settings.logoUrl && !logoError ? (
                    <div className="relative h-10 w-16">
                      <Image
                        src={settings.logoUrl}
                        alt={settings.logoAlt || settings.siteTitle}
                        fill
                        sizes="64px"
                        className="object-contain object-left"
                      />
                    </div>
                  ) : (
                    <span className="font-display text-2xl font-semibold text-[#100f17]">
                      TFC
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => setOpenAtPathname(null)}
                  aria-label="Close studio drawer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#100f17] shadow-sm transition-colors hover:bg-[#100f17] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation (always visible on mobile, subtle quick links on desktop) */}
              <div className="my-8 space-y-8">
                <nav
                  aria-label="Drawer navigation"
                  className="flex flex-col gap-3 md:hidden border-b border-[#dfddd7] pb-6"
                >
                  {headerLinks.map((item) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setOpenAtPathname(null)}
                        className={`font-display text-2xl transition-colors ${
                          active
                            ? "text-[#c1994f]"
                            : "text-[#100f17] hover:text-[#c1994f]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="hidden md:flex flex-col gap-2.5 border-b border-[#dfddd7] pb-6">
                  {headerLinks.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpenAtPathname(null)}
                      className="font-display text-xl text-[#100f17] transition-colors hover:text-[#c1994f]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                {socials.length > 0 && (
                  <div className="space-y-3 border-b border-[#dfddd7] pb-6">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[15px] font-medium text-[#100f17] transition-colors hover:text-[#c1994f]"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Contact Info */}
              <div className="space-y-2 pt-4">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="block font-display text-2xl text-[#100f17] transition-colors hover:text-[#c1994f]"
                >
                  {settings.phone}
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  className="block text-sm text-[#7d7d84] transition-colors hover:text-[#100f17]"
                >
                  {settings.email}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
