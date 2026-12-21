"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  Images,
  FileText,
  Settings,
  Menu as MenuIcon,
  MessageSquare,
  Navigation,
  LogOut,
  ExternalLink,
  X,
} from "lucide-react";
import { ToastProvider } from "@/components/admin/ToastProvider";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Projects", href: "/admin/projects", icon: Images },
  { label: "Pages", href: "/admin/pages", icon: FileText },
  { label: "Navigation", href: "/admin/menu", icon: Navigation },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare },
  { label: "Site Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  userEmail,
  userName,
  children,
}: {
  userEmail: string;
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#111114] border-r border-white/10 p-5">
      <div>
        <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#c69e50]">
              Studio CMS
            </p>
            <p className="font-display text-xl text-[#f5f3ee]">
              Flabbergast
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden text-[#a1a4a8] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon, exact }) => {
            const active = exact
              ? pathname === href
              : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors ${
                  active
                    ? "border-l-2 border-[#c69e50] bg-[#c69e50]/10 font-medium text-[#c69e50]"
                    : "text-[#d1d3d5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-5">
        <div className="px-1">
          <p className="truncate text-xs font-medium text-[#f5f3ee]">
            {userName}
          </p>
          <p className="truncate text-xs text-[#a1a4a8]">{userEmail}</p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-between border border-white/10 px-3 py-2 text-xs text-[#d1d3d5] transition-colors hover:border-[#c69e50] hover:text-[#c69e50]"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="flex w-full items-center gap-2 border border-white/10 px-3 py-2 text-xs text-red-300 transition-colors hover:border-red-500/40 hover:bg-red-500/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-[#d1d3d5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-white/10 bg-[#0e0e11] px-6 py-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex items-center gap-2 text-sm text-[#f5f3ee]"
          >
            <MenuIcon className="h-5 w-5 text-[#c69e50]" />
            <span className="font-display text-lg">Flabbergast Admin</span>
          </button>
        </header>

        <main className="flex-1 p-6 md:p-10">
          <ToastProvider>{children}</ToastProvider>
        </main>
      </div>
    </div>
  );
}
