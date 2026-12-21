import { NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Lightweight health check for uptime monitors (e.g. UptimeRobot).
 * Runs a live `SELECT 1` query so each ping verifies both the web server and PostgreSQL.
 */
export async function GET() {
  await connection();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { ok: true, db: "connected" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, db: "error" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
