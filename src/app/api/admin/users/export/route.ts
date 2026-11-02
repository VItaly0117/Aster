import { NextResponse } from "next/server";
import { csvAttachmentHeaders, usersToCsv } from "@/lib/admin-export";
import { getCurrentUser, requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { parseUserListParams, toUserWhereInput } from "@/lib/users";

// CSV зі списком користувачів із тими самими фільтрами, що й /admin/users (?q, role, status).
const MAX_ROWS = 10_000;

export async function GET(request: Request) {
  // Гостю — 401 як в інших API; далі requireAdmin(): свіжа роль із БД, не-адміна веде на /dashboard?denied=1.
  if (!(await getCurrentUser())) {
    return NextResponse.json({ error: "You need to log in" }, { status: 401 });
  }
  await requireAdmin();

  const { filters } = parseUserListParams(Object.fromEntries(new URL(request.url).searchParams));
  try {
    const users = await prisma.user.findMany({
      where: toUserWhereInput(filters),
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: MAX_ROWS,
      select: { firstName: true, lastName: true, email: true, role: true, isBlocked: true, createdAt: true },
    });
    return new Response(usersToCsv(users), { headers: csvAttachmentHeaders("users", new Date()) });
  } catch (error) {
    console.error("[api/admin/users/export]", error);
    return NextResponse.json({ error: "We could not generate the file. Please try again later." }, { status: 500 });
  }
}
