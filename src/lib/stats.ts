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
  if (limit <= 0) {
    return [];
  }

  const enrollmentCounts = new Map<string, number>();
  for (const courseId of enrolledCourseIds) {
    const currentCount = enrollmentCounts.get(courseId) ?? 0;
    enrollmentCounts.set(courseId, currentCount + 1);
  }

  const courseCounts: CourseEnrollmentCount[] = [];
  for (const course of courses) {
    const count = enrollmentCounts.get(course.id);
    if (!count) {
      continue;
    }

    courseCounts.push({
      courseId: course.id,
      title: course.title,
      count,
    });
  }

  // Stable sort preserves original courses array sequence for identical enrollment counts
  courseCounts.sort((first, second) => second.count - first.count);

  return courseCounts.slice(0, limit);
}
