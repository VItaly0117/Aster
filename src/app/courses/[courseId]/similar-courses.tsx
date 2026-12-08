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
    console.error("[similar-courses] Failed to load similar courses:", error);
    return [];
  }
}

export async function SimilarCourses({ current, userId }: { current: SimilarBase; userId: string | undefined }) {
  const similar = await loadSimilar(current, userId);
  if (similar.length === 0) {
    return null;
  }
  return (
    <section className="mt-16" aria-labelledby="similar-courses-heading">
      <h2 id="similar-courses-heading" className="font-display text-3xl text-foreground">
        Similar courses
      </h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {similar.map((course) => (
          <li
            key={course.id}
            className="relative flex flex-col gap-3 rounded-card bg-surface p-6 shadow-card transition-shadow focus-within:shadow-float hover:shadow-float"
          >
            <h3 className="font-display text-xl leading-[1.2] text-foreground">
              <Link
                className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand"
                href={`/courses/${course.id}`}
              >
                {course.title}
              </Link>
            </h3>
            <p className="line-clamp-3 text-sm leading-normal text-muted">{course.shortDescription}</p>
            <p className="mt-auto flex items-center justify-between text-sm">
              <span className="text-muted">{formatLevel(course.level)}</span>
              <span className="font-semibold text-brand">{formatPrice(course.price)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
