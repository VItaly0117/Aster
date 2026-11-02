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
  const subject = kind === "module" ? "module" : "lesson";
  const history: string[] = [];
  if (input.completionCount > 0) {
    history.push(`lesson completions by students: ${input.completionCount}`);
  }
  if (input.attemptCount > 0) {
    history.push(`test attempts: ${input.attemptCount}`);
  }
  if (input.submissionCount > 0) {
    history.push(`assignment answers: ${input.submissionCount}`);
  }
  if (history.length > 0) {
    return {
      ok: false,
      message: `You cannot delete this ${subject}: it has student data (${history.join("; ")}). Deleting it would erase their progress. Edit the content instead of deleting it.`,
    };
  }
  if (input.courseIsPublished && input.remainingLessonCount === 0) {
    return {
      ok: false,
      message: `This is the last lesson of a published course. Unpublish the course first, then delete the ${subject}.`,
    };
  }
  return { ok: true };
}
