import { describe, expect, it } from "vitest";
import { addRating } from "./rating-aggregate";

// Тести — специфікація для Епіка 12 "Рейтинг і відгуки" (docs/07-task-backlog.md):
// інкрементальне оновлення Course.ratingAvg / ratingCount при новій оцінці.

describe("addRating", () => {
  it("handles the first rating", () => {
    expect(addRating(0, 0, 8)).toEqual({ ratingAvg: 8, ratingCount: 1 });
  });

  it("averages a second rating", () => {
    expect(addRating(8, 1, 9)).toEqual({ ratingAvg: 8.5, ratingCount: 2 });
  });

  it("keeps an exact integer average", () => {
    expect(addRating(8.5, 2, 10)).toEqual({ ratingAvg: 9, ratingCount: 3 });
  });

  it("lowers the average when a low rating arrives", () => {
    expect(addRating(9, 3, 7)).toEqual({ ratingAvg: 8.5, ratingCount: 4 });
  });

  it("rounds to one decimal place", () => {
    expect(addRating(7.5, 2, 8)).toEqual({ ratingAvg: 7.7, ratingCount: 3 }); // 23/3
    expect(addRating(8.3, 3, 10)).toEqual({ ratingAvg: 8.7, ratingCount: 4 }); // 8.725 -> 8.7
  });

  it("throws a RangeError for a negative or non-integer currentCount", () => {
    expect(() => addRating(5, -1, 5)).toThrow(RangeError);
    expect(() => addRating(5, 1.5, 5)).toThrow(RangeError);
  });
});
