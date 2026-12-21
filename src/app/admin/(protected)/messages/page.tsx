import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <MessagesManager
      initialMessages={messages.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        phone: m.phone,
        message: m.message,
        consent: m.consent,
        isRead: m.isRead,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
