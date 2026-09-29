import { describe, expect, it } from "vitest";
import { calculateProgressPercent } from "./progress";

// Тести — специфікація для Епіка 8 "Прогрес навчання" (docs/07-task-backlog.md).
// ТЗ, розділ 12: курс з 20 уроків, завершено 12 -> прогрес 60%.

describe("calculateProgressPercent", () => {
  it("matches the exact TZ example: 12 of 20 lessons -> 60%", () => {
    expect(calculateProgressPercent(12, 20)).toBe(60);
  });

  it("returns 0 for zero completed lessons", () => {
    expect(calculateProgressPercent(0, 20)).toBe(0);
  });

  it("returns 100 when all lessons are completed", () => {
    expect(calculateProgressPercent(20, 20)).toBe(100);
  });

  it("clamps completed above total to 100%, never over", () => {
    expect(calculateProgressPercent(25, 20)).toBe(100);
  });

  it("clamps a negative completed count to 0%", () => {
    expect(calculateProgressPercent(-3, 20)).toBe(0);
  });

  it("returns 0 when total is zero, never divides by zero or returns NaN", () => {
    expect(calculateProgressPercent(5, 0)).toBe(0);
    expect(Number.isNaN(calculateProgressPercent(5, 0))).toBe(false);
  });

  it("rounds a repeating fraction to the nearest integer", () => {
    expect(calculateProgressPercent(1, 3)).toBe(33); // 33.33...
    expect(calculateProgressPercent(2, 3)).toBe(67); // 66.66...
  });
});
