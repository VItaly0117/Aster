export interface CourseRef {
  id: string;
  title: string;
}

export interface CourseEnrollmentCount {
  courseId: string;
  title: string;
  count: number;
}

/** Aggregates and ranks courses by enrollment count in descending order. */
export function getTopCourses(
  enrolledCourseIds: string[],
  courses: CourseRef[],
  limit: number,
): CourseEnrollmentCount[] {
  const enrollmentCounts = new Map<string, number>();
  for (const courseId of enrolledCourseIds) {
    enrollmentCounts.set(courseId, (enrollmentCounts.get(courseId) ?? 0) + 1);
  }
  return rankCourseCounts(
    [...enrollmentCounts].map(([courseId, count]) => ({ courseId, count })),
    courses,
    limit,
  );
}

/**
 * Rank already aggregated counts (e.g. Prisma enrollment.groupBy) — the dashboard does not
 * have to load every enrollment row just to count them.
 */
export function rankCourseCounts(
  counts: { courseId: string; count: number }[],
  courses: CourseRef[],
  limit: number,
): CourseEnrollmentCount[] {
  if (limit <= 0) {
    return [];
  }

  const countByCourseId = new Map(counts.map(({ courseId, count }) => [courseId, count]));
  const courseCounts: CourseEnrollmentCount[] = [];
  for (const course of courses) {
    const count = countByCourseId.get(course.id);
    if (!count) {
      continue;
    }
    courseCounts.push({ courseId: course.id, title: course.title, count });
  }

  // Stable sort preserves original courses array sequence for identical enrollment counts
  courseCounts.sort((first, second) => second.count - first.count);

  return courseCounts.slice(0, limit);
}
