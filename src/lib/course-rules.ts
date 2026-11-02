// Правила публікації та видалення в адмінці (Епік 14 + довідники Епіку 3). Чисті функції:
// Server Actions рахують дані в транзакції й питають ці правила перед записом.

export type RuleResult = { ok: true } | { ok: false; message: string };

/** A course can be published only when at least one module has at least one lesson. */
export function canPublishCourse(modules: { lessonCount: number }[]): RuleResult {
  if (modules.length === 0) {
    return { ok: false, message: "You cannot publish a course without any modules. Add a module and a lesson." };
  }
  if (!modules.some((module) => module.lessonCount > 0)) {
    return { ok: false, message: "You cannot publish a course without any lessons. Add a lesson to at least one module." };
  }
  return { ok: true };
}

/**
 * Enrollment, сертифікати й відгуки видаляються каскадно разом із курсом (onDelete: Cascade),
 * тож курс, на який уже записувалися, видаляти не можна — лише зняти з публікації.
 */
export function canDeleteCourse(input: {
  enrollmentCount: number;
  isPublished: boolean;
}): { ok: true } | { ok: false; message: string; suggestUnpublish: boolean } {
  if (input.enrollmentCount > 0) {
    return {
      ok: false,
      suggestUnpublish: input.isPublished,
      message:
        `Students enrolled in this course: ${input.enrollmentCount}. Deleting it would erase their progress, ` +
        "enrollments and certificates. " +
        (input.isPublished
          ? "To hide the course from new students, unpublish it."
          : "The course is already unpublished, so new students cannot see it."),
    };
  }
  return { ok: true };
}

/**
 * Категорію чи викладача з курсами не видаляємо: зовнішній ключ (ON DELETE SET NULL) мовчки
 * відв'язав би курси, і вони зникли б із фільтрів каталогу.
 */
export function canDeleteReference(kind: "category" | "instructor", courseCount: number): RuleResult {
  if (courseCount > 0) {
    const subject = kind === "category" ? "The category" : "The instructor";
    return {
      ok: false,
      message: `${subject} still has courses (${courseCount}). Move them to another ${kind} or delete them first.`,
    };
  }
  return { ok: true };
}
