import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Flabbergast Admin",
  },
  robots: { index: false, follow: false },
};

async function ProtectedAdminGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      userEmail={session.user.email || ""}
      userName={session.user.name || "Admin"}
    >
      {children}
    </AdminShell>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-sm text-[#a1a4a8]">
          Loading studio admin...
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
