import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatLevel, formatPrice } from "@/lib/format";
import { findSimilarCourses, type SimilarBase } from "@/lib/similar-courses";

// Блок «Схожі курси» на сторінці курсу. Вибір і порядок — чиста функція findSimilarCourses
// (категорія, викладач, рівень, тип ціни); тут лише вибірка кандидатів із БД.

const CANDIDATE_LIMIT = 60;

async function loadSimilar(current: SimilarBase, userId: string | undefined) {
  try {
    const orConditions = [
      ...(current.categoryId ? [{ categoryId: current.categoryId }] : []),
      ...(current.instructorId ? [{ instructorId: current.instructorId }] : []),
      { level: current.level as "BEGINNER" | "INTERMEDIATE" | "ADVANCED" },
    ];
    const [candidates, enrollments] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true, id: { not: current.id }, OR: orConditions },
        select: {
          id: true,
          title: true,
          shortDescription: true,
          categoryId: true,
          instructorId: true,
          level: true,
          price: true,
          isPublished: true,
          studentsCount: true,
        },
        orderBy: { studentsCount: "desc" },
        take: CANDIDATE_LIMIT,
      }),
      // Курси, на які студент уже записаний, не пропонуємо.
      userId
        ? prisma.enrollment.findMany({ where: { userId }, select: { courseId: true } })
        : Promise.resolve([]),
    ]);
    return findSimilarCourses(current, candidates, {
      excludeIds: enrollments.map((enrollment) => enrollment.courseId),
    });
  } catch (error) {
    // Блок другорядний: якщо БД не відповіла, сторінка курсу все одно показується.
    console.error("[similar-courses] Не вдалося завантажити схожі курси:", error);
    return [];
  }
}

export async function SimilarCourses({ current, userId }: { current: SimilarBase; userId: string | undefined }) {
  const similar = await loadSimilar(current, userId);
  if (similar.length === 0) {
    return null;
  }
  return (
    <section className="mt-12" aria-labelledby="similar-courses-heading">
      <h2 id="similar-courses-heading" className="text-2xl font-semibold">
        Схожі курси
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {similar.map((course) => (
          <li key={course.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
            <Link className="font-medium text-blue-700 underline dark:text-blue-300" href={`/courses/${course.id}`}>
              {course.title}
            </Link>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{course.shortDescription}</p>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {formatLevel(course.level)} · {formatPrice(course.price)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
