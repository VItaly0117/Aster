export interface EnrollmentInput {
  isPublished: boolean;
  price: number;
  alreadyEnrolled: boolean;
  isBlocked: boolean;
  /** Тільки для демо: прапорець симуляції тестової оплати. */
  demoPayment?: boolean;
}

export type EnrollmentFailureReason =
  | "not_published"
  | "already_enrolled"
  | "blocked"
  | "payment_required";

export type EnrollmentDecision =
  | { ok: true }
  | { ok: false; reason: EnrollmentFailureReason };

/**
 * Оцінює можливість запису користувача на курс на основі суворих правил пріоритету.
 */
export function canEnroll(input: EnrollmentInput): EnrollmentDecision {
  if (!input.isPublished) {
    return { ok: false, reason: "not_published" };
  }

  if (input.alreadyEnrolled) {
    return { ok: false, reason: "already_enrolled" };
  }

  if (input.isBlocked) {
    return { ok: false, reason: "blocked" };
  }

  // Тільки для демо: дозволяє симулювати оплату курсу без залучення реальної платіжної системи.
  if (input.price > 0 && input.demoPayment !== true) {
    return { ok: false, reason: "payment_required" };
  }

  return { ok: true };
}
