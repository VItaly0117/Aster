import { describe, expect, it } from "vitest";
import { calculateAverageRating, isValidRating } from "./reviews";

// Тести — специфікація для Епіка 12 "Рейтинг і відгуки" (docs/07-task-backlog.md, опційно).
// ТЗ, розділ 16: оцінка 1–5 або 1–10 балів; на сторінці курсу — середній рейтинг.

describe("calculateAverageRating", () => {
  it("returns 0 for an empty list, never NaN", () => {
    expect(calculateAverageRating([])).toBe(0);
  });

  it("returns the exact value when it divides evenly", () => {
    expect(calculateAverageRating([9, 10])).toBe(9.5);
  });

  it("rounds to one decimal place", () => {
    expect(calculateAverageRating([7, 8, 10])).toBe(8.3); // 25/3 = 8.333...
  });

  it("rounds a repeating decimal up correctly", () => {
    expect(calculateAverageRating([1, 2, 2])).toBe(1.7); // 5/3 = 1.666...
  });

  it("handles a single rating", () => {
    expect(calculateAverageRating([4])).toBe(4);
  });
});

describe("isValidRating", () => {
  it("accepts integers within a 1-5 scale", () => {
    expect(isValidRating(1, 5)).toBe(true);
    expect(isValidRating(5, 5)).toBe(true);
    expect(isValidRating(3, 5)).toBe(true);
  });

  it("rejects values outside a 1-5 scale", () => {
    expect(isValidRating(0, 5)).toBe(false);
    expect(isValidRating(6, 5)).toBe(false);
    expect(isValidRating(-1, 5)).toBe(false);
  });

  it("accepts integers within a 1-10 scale", () => {
    expect(isValidRating(1, 10)).toBe(true);
    expect(isValidRating(10, 10)).toBe(true);
  });

  it("rejects values outside a 1-10 scale", () => {
    expect(isValidRating(0, 10)).toBe(false);
    expect(isValidRating(11, 10)).toBe(false);
  });

  it("rejects non-integer (half-star) ratings on either scale", () => {
    expect(isValidRating(2.5, 5)).toBe(false);
    expect(isValidRating(3.5, 10)).toBe(false);
  });
});
