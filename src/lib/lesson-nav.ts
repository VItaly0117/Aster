// Чиста логіка навігації сторінки уроку (Епік 7).

export interface PrevNextLessonIds {
  prevLessonId: string | null;
  nextLessonId: string | null;
}

/**
 * Resolve the neighbours of a lesson in the course-wide study order (modules by orderIndex,
 * then lessons by orderIndex). Навігація наскрізна: з останнього уроку модуля "Наступний"
 * веде в перший урок наступного модуля. Невідомий id -> обидва null.
 */
export function getPrevNextLessonIds(
  orderedLessonIds: string[],
  currentId: string,
): PrevNextLessonIds {
  const index = orderedLessonIds.indexOf(currentId);
  if (index === -1) {
    return { prevLessonId: null, nextLessonId: null };
  }
  return {
    prevLessonId: index > 0 ? orderedLessonIds[index - 1] : null,
    nextLessonId: index < orderedLessonIds.length - 1 ? orderedLessonIds[index + 1] : null,
  };
}

/**
 * Хто може відкрити урок: записаний на курс студент або адміністратор (для перевірки
 * контенту без запису).
 */
export function canViewLesson(role: "STUDENT" | "ADMIN", isEnrolled: boolean): boolean {
  return role === "ADMIN" || isEnrolled;
}
