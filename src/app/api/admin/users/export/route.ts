import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { parseUserListParams, toUserWhereInput } from "@/lib/users";
import { buildUsersCsv } from "@/lib/users-export";

// CSV-експорт користувачів для адмінки (Епік 13): GET /api/admin/users/export?q=&role=&status=.
// 200 — файл, 401 — немає сесії, 403 — не адміністратор, 503 — БД недоступна.
// Це route handler, а не сторінка: layout адмінки його не захищає, тож роль перевіряємо тут
// (getCurrentUser бере свіжі роль і блокування з БД).

const MAX_EXPORT_ROWS = 10_000;

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Потрібна авторизація" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Недостатньо прав" }, { status: 403 });
  }

  const { filters } = parseUserListParams(Object.fromEntries(new URL(request.url).searchParams));
  try {
    const users = await prisma.user.findMany({
      where: toUserWhereInput(filters),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: MAX_EXPORT_ROWS,
      select: { email: true, firstName: true, lastName: true, role: true, isBlocked: true, createdAt: true },
    });
    const date = new Date().toISOString().slice(0, 10);
    return new Response(buildUsersCsv(users), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="users-${date}.csv"`,
        // Персональні дані: не кешуємо ні в браузері, ні в проміжних кешах.
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/users/export] Не вдалося вивантажити користувачів:", error);
    return NextResponse.json({ error: "Сервіс тимчасово недоступний" }, { status: 503 });
  }
}
