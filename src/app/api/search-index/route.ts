import { NextResponse } from "next/server";
import type { IndexedCourse } from "@/lib/command-search";
import { prisma } from "@/lib/prisma";

// Легкий індекс опублікованих курсів для палітри пошуку (⌘K): палітра фільтрує його в браузері.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { studentsCount: "desc" },
      select: {
        id: true,
        title: true,
        shortDescription: true,
        category: { select: { name: true } },
        instructor: { select: { fullName: true } },
      },
    });
    const courses: IndexedCourse[] = rows.map((row) => ({
      id: row.id,
      title: row.title,
      shortDescription: row.shortDescription ?? "",
      categoryName: row.category?.name ?? null,
      instructorName: row.instructor?.fullName ?? null,
    }));
    return NextResponse.json({ courses }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("[search-index] Failed to load courses:", error);
    return NextResponse.json({ courses: [] }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
