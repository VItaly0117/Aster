import { describe, expect, it } from "vitest";
import { formatCourseType, formatDuration, formatLevel, formatPrice } from "./format";

// Тести — специфікація спільних форматерів для карток курсу (ТЗ, розділ 8):
// ціна, тривалість, рівень складності.

describe("formatPrice", () => {
  it("returns 'Безкоштовно' for a zero price", () => {
    expect(formatPrice(0)).toBe("Безкоштовно");
  });

  it("formats a small price with the currency", () => {
    expect(formatPrice(500)).toBe("500 грн");
  });

  it("groups thousands with a regular space", () => {
    expect(formatPrice(1500)).toBe("1 500 грн");
    expect(formatPrice(1234567)).toBe("1 234 567 грн");
  });

  it("rounds to a whole number before grouping", () => {
    expect(formatPrice(999.6)).toBe("1 000 грн");
  });

  it("throws a RangeError for negative or NaN prices", () => {
    expect(() => formatPrice(-1)).toThrow(RangeError);
    expect(() => formatPrice(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatDuration", () => {
  it("formats whole hours", () => {
    expect(formatDuration(12)).toBe("12 год");
    expect(formatDuration(0)).toBe("0 год");
  });

  it("rounds fractional hours to the nearest whole hour", () => {
    expect(formatDuration(4.4)).toBe("4 год");
    expect(formatDuration(4.6)).toBe("5 год");
  });

  it("throws a RangeError for negative or NaN durations", () => {
    expect(() => formatDuration(-2)).toThrow(RangeError);
    expect(() => formatDuration(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatLevel", () => {
  it("returns Ukrainian labels for every level", () => {
    expect(formatLevel("BEGINNER")).toBe("Початковий");
    expect(formatLevel("INTERMEDIATE")).toBe("Середній");
    expect(formatLevel("ADVANCED")).toBe("Просунутий");
  });
});

describe("formatCourseType", () => {
  it("labels a course by price (ТЗ, розділ 8: «тип курсу»)", () => {
    expect(formatCourseType(0)).toBe("Безкоштовний");
    expect(formatCourseType(1500)).toBe("Платний");
  });
});
