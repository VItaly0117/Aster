/**
 * Return the first lesson that has not been completed, or null if none remain.
 */
export function getNextLessonId(
  orderedLessonIds: string[],
  completedLessonIds: string[],
): string | null {
  const completedIds = new Set(completedLessonIds);
  return orderedLessonIds.find((lessonId) => !completedIds.has(lessonId)) ?? null;
}
