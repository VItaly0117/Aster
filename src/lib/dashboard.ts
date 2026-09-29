import { getNextLessonId } from "./lessons";
import { calculateProgressPercent } from "./progress";

// Чиста логіка особистого кабінету (Епік 2): підсумок прогресу по одному курсу.

export interface CourseModuleOutline {
  id: string;
  /** Уроки модуля в порядку проходження (orderIndex). */
  lessonIds: string[];
}

export interface CourseProgressSummary {
  totalLessons: number;
  completedLessons: number;
  percent: number;
  totalModules: number;
  completedModules: number;
  /** null — усі уроки пройдено (або в курсі немає уроків). */
  nextLessonId: string | null;
}

/**
 * A module counts as completed when it has at least one lesson and every lesson is done.
 * Порожній модуль (без уроків) не рахується завершеним — інакше щойно створений
 * адміністратором модуль одразу "завершувався" б у всіх студентів.
 */
export function countCompletedModules(
  modules: CourseModuleOutline[],
  completedLessonIds: Iterable<string>,
): number {
  const completed = new Set(completedLessonIds);
  return modules.filter(
    (module) =>
      module.lessonIds.length > 0 && module.lessonIds.every((lessonId) => completed.has(lessonId)),
  ).length;
}

/** Summarize a student's progress in one course; modules must already be in study order. */
export function summarizeCourseProgress(
  modules: CourseModuleOutline[],
  completedLessonIds: Iterable<string>,
): CourseProgressSummary {
  const orderedLessonIds = modules.flatMap((module) => module.lessonIds);
  const courseLessonIds = new Set(orderedLessonIds);
  // Завершення з інших курсів (LessonCompletion вибирається по користувачу цілком) не рахуємо.
  const completedInCourse = [...new Set(completedLessonIds)].filter((id) => courseLessonIds.has(id));

  return {
    totalLessons: orderedLessonIds.length,
    completedLessons: completedInCourse.length,
    percent: calculateProgressPercent(completedInCourse.length, orderedLessonIds.length),
    totalModules: modules.length,
    completedModules: countCompletedModules(modules, completedInCourse),
    nextLessonId: getNextLessonId(orderedLessonIds, completedInCourse),
  };
}
