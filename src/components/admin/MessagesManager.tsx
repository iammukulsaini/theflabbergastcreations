"use client";

import { useMemo, useState } from "react";
import { Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import { useToast } from "@/components/admin/ToastProvider";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface AdminMessageItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  isRead: boolean;
  createdAt: string;
}

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: AdminMessageItem[];
}) {
  const [messages, setMessages] = useState<AdminMessageItem[]>(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminMessageItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );

  const visibleMessages = useMemo(
    () =>
      filter === "unread" ? messages.filter((m) => !m.isRead) : messages,
    [messages, filter]
  );

  const toggleRead = async (msg: AdminMessageItem) => {
    const nextRead = !msg.isRead;
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: nextRead }),
      });
      if (!res.ok) {
        showToast("Failed to update message status", "error");
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: nextRead } : m))
      );
      showToast(nextRead ? "Marked as read" : "Marked as unread");
    } catch {
      showToast("Network error updating message", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/messages/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Failed to delete message", "error");
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast("Message deleted");
      setDeleteTarget(null);
    } catch {
      showToast("Network error deleting message", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[#c69e50]">
            Contact Inquiries
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#f5f3ee] md:text-4xl">
            Messages ({unreadCount} unread)
          </h1>
          <p className="mt-2 text-sm text-[#a1a4a8]">
            Inquiries submitted from your Contact Us page.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] ${
              filter === "all"
                ? "border-[#c69e50] bg-[#c69e50] text-[#0a0a0a] font-semibold"
                : "border-white/15 text-[#d1d3d5] hover:border-white/30"
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] ${
              filter === "unread"
                ? "border-[#c69e50] bg-[#c69e50] text-[#0a0a0a] font-semibold"
                : "border-white/15 text-[#d1d3d5] hover:border-white/30"
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {visibleMessages.map((msg) => (
          <div
            key={msg.id}
            className={`border p-5 space-y-4 transition-colors ${
              msg.isRead
                ? "border-white/10 bg-[#111114]"
                : "border-[#c69e50]/50 bg-[#161512]"
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-2xl text-[#f5f3ee]">
                    {msg.name}
                  </h2>
                  {!msg.isRead && (
                    <span className="bg-[#c69e50] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0a0a0a]">
                      Unread
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#a1a4a8]">
                  <a
                    href={`mailto:${msg.email}`}
                    className="inline-flex items-center gap-1.5 text-[#c69e50] hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{msg.email}</span>
                  </a>

                  {msg.phone && (
                    <a
                      href={`tel:${msg.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 hover:text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{msg.phone}</span>
                    </a>
                  )}

                  <span>
                    {new Date(msg.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleRead(msg)}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-[#f5f3ee] hover:border-[#c69e50] hover:text-[#c69e50]"
                >
                  {msg.isRead ? (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Mark Unread</span>
                    </>
                  ) : (
                    <>
                      <MailOpen className="h-3.5 w-3.5" />
                      <span>Mark Read</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(msg)}
                  aria-label={`Delete message from ${msg.name}`}
                  className="border border-white/15 p-2 text-red-400 hover:border-red-500/40 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="whitespace-pre-line border-t border-white/10 pt-4 text-sm leading-relaxed text-[#d1d3d5]">
              {msg.message}
            </p>
          </div>
        ))}

        {visibleMessages.length === 0 && (
          <div className="border border-white/10 bg-[#141416] p-10 text-center text-sm text-[#a1a4a8]">
            {filter === "unread"
              ? "No unread messages."
              : "No contact submissions yet."}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete message from "${deleteTarget?.name ?? ""}"?`}
        description="This permanently deletes this contact inquiry from the database."
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
