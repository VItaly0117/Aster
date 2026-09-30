// Правила публікації та видалення в адмінці (Епік 14 + довідники Епіку 3). Чисті функції:
// Server Actions рахують дані в транзакції й питають ці правила перед записом.

export type RuleResult = { ok: true } | { ok: false; message: string };

/** A course can be published only when at least one module has at least one lesson. */
export function canPublishCourse(modules: { lessonCount: number }[]): RuleResult {
  if (modules.length === 0) {
    return { ok: false, message: "Не можна опублікувати курс без жодного модуля. Додайте модуль і урок." };
  }
  if (!modules.some((module) => module.lessonCount > 0)) {
    return { ok: false, message: "Не можна опублікувати курс без жодного уроку. Додайте урок хоча б в один модуль." };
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
        `На курс записано студентів: ${input.enrollmentCount}. Видалення стерло б їхній прогрес, ` +
        "записи та сертифікати. " +
        (input.isPublished
          ? "Щоб приховати курс від нових студентів, зніміть його з публікації."
          : "Курс уже знято з публікації — нові студенти його не бачать."),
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
    const subject = kind === "category" ? "У категорії" : "У викладача";
    return {
      ok: false,
      message: `${subject} є курси (${courseCount}). Спочатку перенесіть їх в іншу ${kind === "category" ? "категорію" : "картку викладача"} або видаліть.`,
    };
  }
  return { ok: true };
}
