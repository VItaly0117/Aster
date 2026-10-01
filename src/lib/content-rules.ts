// Правило видалення модуля/уроку в адмінці (Епік 14). Узгоджене з правилом курсу (PR 2,
// canDeleteCourse): каскад (onDelete: Cascade) стер би завершення уроків, спроби тестів і
// відповіді на завдання — прогрес і історія студентів зникли б, тож такий вміст не видаляємо.

export interface ContentDeleteInput {
  /** LessonCompletion у видалюваних уроках. */
  completionCount: number;
  /** TestAttempt тесту модуля (лише для модуля). */
  attemptCount: number;
  /** AssignmentSubmission завдань видалюваних уроків. */
  submissionCount: number;
  courseIsPublished: boolean;
  /** Скільки уроків лишиться в курсі після видалення. */
  remainingLessonCount: number;
}

export function canDeleteContent(
  kind: "module" | "lesson",
  input: ContentDeleteInput,
): { ok: true } | { ok: false; message: string } {
  const subject = kind === "module" ? "модуль" : "урок";
  const history: string[] = [];
  if (input.completionCount > 0) {
    history.push(`завершень уроків студентами: ${input.completionCount}`);
  }
  if (input.attemptCount > 0) {
    history.push(`спроб тесту: ${input.attemptCount}`);
  }
  if (input.submissionCount > 0) {
    history.push(`відповідей на практичні завдання: ${input.submissionCount}`);
  }
  if (history.length > 0) {
    return {
      ok: false,
      message: `Не можна видалити ${subject}: є дані студентів (${history.join("; ")}). Видалення стерло б їхній прогрес. Відредагуйте вміст замість видалення.`,
    };
  }
  if (input.courseIsPublished && input.remainingLessonCount === 0) {
    return {
      ok: false,
      message: `Це останній урок опублікованого курсу. Спочатку зніміть курс з публікації, потім видаляйте ${subject}.`,
    };
  }
  return { ok: true };
}
