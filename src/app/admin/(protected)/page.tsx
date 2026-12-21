import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  FolderKanban,
  Images,
  FileText,
  MessageSquare,
  Plus,
  ArrowRight,
} from "lucide-react";

async function DashboardStats() {
  const [projectsCount, categoriesCount, pagesCount, unreadMessagesCount] =
    await Promise.all([
      prisma.project.count(),
      prisma.category.count(),
      prisma.page.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
    ]);

  const stats = [
    {
      label: "Projects",
      value: projectsCount,
      icon: Images,
      href: "/admin/projects",
      note: "Portfolio stories",
    },
    {
      label: "Categories",
      value: categoriesCount,
      icon: FolderKanban,
      href: "/admin/categories",
      note: "Portfolio sections",
    },
    {
      label: "Custom Pages",
      value: pagesCount,
      icon: FileText,
      href: "/admin/pages",
      note: "Block-based pages",
    },
    {
      label: "Unread Messages",
      value: unreadMessagesCount,
      icon: MessageSquare,
      href: "/admin/messages",
      note: "Contact inquiries",
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, href, note }) => (
        <Link
          key={label}
          href={href}
          className="group block border border-white/10 bg-[#141416] p-6 transition-colors hover:border-[#c69e50]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.18em] text-[#a1a4a8]">
              {label}
            </span>
            <Icon className="h-4 w-4 text-[#c69e50]" />
          </div>
          <p className="mt-4 font-display text-4xl text-[#f5f3ee]">{value}</p>
          <div className="mt-2 flex items-center justify-between text-xs text-[#a1a4a8]">
            <span>{note}</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#c69e50] opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        </Link>
      ))}
    </div>
  );
}

function DashboardStatsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse border border-white/10 bg-[#141416] p-6"
        />
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Studio Overview
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Manage categories, photo projects, pages, and site settings for The
            Flabbergast Creations.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Manage Categories</span>
          </Link>
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 bg-[#c69e50] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0a0a0a] hover:bg-[#b78d3d]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </Link>
        </div>
      </div>

      <Suspense fallback={<DashboardStatsSkeleton />}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}
