import { NextResponse } from "next/server";
import { certificatesToCsv, csvAttachmentHeaders } from "@/lib/admin-export";
import { getCurrentUser, requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

// CSV з усіма виданими сертифікатами (номер, студент, курс, дата, посилання на перевірку).
const MAX_ROWS = 10_000;

export async function GET(request: Request) {
  // Гостю — 401 як в інших API; далі requireAdmin(): свіжа роль із БД, не-адміна веде на /dashboard?denied=1.
  if (!(await getCurrentUser())) {
    return NextResponse.json({ error: "You need to log in" }, { status: 401 });
  }
  await requireAdmin();

  try {
    const certificates = await prisma.certificate.findMany({
      orderBy: [{ issuedAt: "desc" }, { id: "asc" }],
      take: MAX_ROWS,
      select: {
        certificateNumber: true,
        issuedAt: true,
        user: { select: { firstName: true, lastName: true, email: true } },
        course: { select: { title: true } },
      },
    });
    const csv = certificatesToCsv(certificates, new URL(request.url).origin);
    return new Response(csv, { headers: csvAttachmentHeaders("certificates", new Date()) });
  } catch (error) {
    console.error("[api/admin/certificates/export]", error);
    return NextResponse.json({ error: "We could not generate the file. Please try again later." }, { status: 500 });
  }
}
