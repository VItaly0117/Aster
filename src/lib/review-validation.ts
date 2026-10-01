import { isValidRating } from "./reviews";

const MAX_TEXT_LENGTH = 2000;
const RATING_SCALE = 5;

export interface ReviewInput {
  rating: unknown;
  text: unknown;
}

export interface ValidReview {
  rating: number;
  text: string;
}

export type ValidationFailureReason =
  | "invalid_rating"
  | "invalid_text"
  | "text_too_long";

export type ValidationResult =
  | { ok: true; value: ValidReview }
  | { ok: false; reason: ValidationFailureReason };

/** Перетворює та перевіряє рейтинг за встановленою шкалою. */
function parseRating(rating: unknown): number | null {
  if (typeof rating !== "number" && typeof rating !== "string") {
    return null;
  }

  // Порожні та пробільні рядки відхиляються до Number(), оскільки Number("") повертає 0 замість помилки.
  if (typeof rating === "string" && rating.trim().length === 0) {
    return null;
  }

  const numericRating = typeof rating === "number" ? rating : Number(rating);
  if (!isValidRating(numericRating, RATING_SCALE)) {
    return null;
  }

  return numericRating;
}

/** Валідує вхідні дані відгуку та повертає нормалізований результат або причину помилки. */
export function validateReview(input: ReviewInput): ValidationResult {
  const rating = parseRating(input.rating);
  if (rating === null) {
    return { ok: false, reason: "invalid_rating" };
  }

  if (typeof input.text !== "string") {
    return { ok: false, reason: "invalid_text" };
  }

  const trimmedText = input.text.trim();
  if (trimmedText.length > MAX_TEXT_LENGTH) {
    return { ok: false, reason: "text_too_long" };
  }

  return {
    ok: true,
    value: {
      rating,
      text: trimmedText,
    },
  };
}
