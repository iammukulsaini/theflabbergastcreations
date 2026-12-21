import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendContactEmail } from "@/lib/email";

const contactPayloadSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().default(""),
  message: z.string().trim().min(10),
  consent: z.literal(true),
  website: z.string().optional().default(""), // honeypot
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields and consent." },
        { status: 400 }
      );
    }

    // Silent drop if honeypot was filled by a bot
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const [created, settings] = await Promise.all([
      prisma.contactMessage.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone ?? "",
          message: parsed.data.message,
          consent: parsed.data.consent,
          isRead: false,
        },
      }),
      prisma.siteSetting.findUnique({
        where: { id: "default" },
        select: { email: true },
      }),
    ]);

    await sendContactEmail({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      message: parsed.data.message,
      toEmail: settings?.email || "theflabbergastcreations@gmail.com",
    });

    return NextResponse.json({ id: created.id, ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your request." },
      { status: 500 }
    );
  }
}
