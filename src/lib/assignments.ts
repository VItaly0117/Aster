export const MAX_SUBMISSION_LENGTH = 5000;

export type SubmissionValidation =
  | { ok: true; value: string }
  | { ok: false; error: "empty" | "too_long" };

/**
 * Validates a student assignment submission by trimming whitespace and enforcing length limits.
 */
export function validateSubmission(text: string): SubmissionValidation {
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: "empty" };
  }

  if (trimmed.length > MAX_SUBMISSION_LENGTH) {
    return { ok: false, error: "too_long" };
  }

  return { ok: true, value: trimmed };
}
