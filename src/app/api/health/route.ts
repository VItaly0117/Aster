import { NextResponse } from "next/server";
import { buildHealthReport } from "@/lib/health";
import { prisma } from "@/lib/prisma";

// Живий стан сервісу для перевірки деплою та моніторингу: без сесії, без кешу,
// відповідь не містить тексту помилок (див. src/lib/health.ts).
export const dynamic = "force-dynamic";

export async function GET() {
  const { httpStatus, body } = await buildHealthReport(() => prisma.$queryRaw`SELECT 1`);
  return NextResponse.json(body, {
    status: httpStatus,
    headers: { "Cache-Control": "no-store" },
  });
}
