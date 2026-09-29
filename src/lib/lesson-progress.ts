import { getNextLessonId } from "./lessons";
import { calculateProgressPercent } from "./progress";

// Чиста логіка прогресу після "Завершити урок" (Епіки 7–8).

export interface CourseCompletionState {
  progressPercent: number;
  /** Перший непройдений урок курсу; null — пройдено все. */
  nextLessonId: string | null;
  /** true — пройдено всі уроки, запис на курс переводиться в COMPLETED. */
  courseCompleted: boolean;
}

export function getCourseCompletionState(
  orderedLessonIds: string[],
  completedLessonIds: Iterable<string>,
): CourseCompletionState {
  const courseLessonIds = new Set(orderedLessonIds);
  // Завершення уроків інших курсів і дублікати не повинні завищувати відсоток.
  const completedInCourse = [...new Set(completedLessonIds)].filter((id) => courseLessonIds.has(id));
  const nextLessonId = getNextLessonId(orderedLessonIds, completedInCourse);

  return {
    progressPercent: calculateProgressPercent(completedInCourse.length, orderedLessonIds.length),
    nextLessonId,
    // Курс без уроків не вважаємо завершеним — завершувати там нічого.
    courseCompleted: orderedLessonIds.length > 0 && nextLessonId === null,
  };
}
