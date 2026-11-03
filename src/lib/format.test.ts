import { describe, expect, it } from "vitest";
import { formatCourseType, formatDuration, formatLevel, formatPrice } from "./format";

// Тести — специфікація спільних форматерів для карток курсу (ТЗ, розділ 8):
// ціна, тривалість, рівень складності.

describe("formatPrice", () => {
  it("returns 'Free' for a zero price", () => {
    expect(formatPrice(0)).toBe("Free");
  });

  it("formats a small price with the currency", () => {
    expect(formatPrice(500)).toBe("500 UAH");
  });

  it("groups thousands with commas", () => {
    expect(formatPrice(1500)).toBe("1,500 UAH");
    expect(formatPrice(1234567)).toBe("1,234,567 UAH");
  });

  it("rounds to a whole number before grouping", () => {
    expect(formatPrice(999.6)).toBe("1,000 UAH");
  });

  it("throws a RangeError for negative or NaN prices", () => {
    expect(() => formatPrice(-1)).toThrow(RangeError);
    expect(() => formatPrice(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatDuration", () => {
  it("formats whole hours", () => {
    expect(formatDuration(12)).toBe("12 hours");
    expect(formatDuration(0)).toBe("0 hours");
  });

  it("rounds fractional hours to the nearest whole hour", () => {
    expect(formatDuration(4.4)).toBe("4 hours");
    expect(formatDuration(4.6)).toBe("5 hours");
  });

  it("throws a RangeError for negative or NaN durations", () => {
    expect(() => formatDuration(-2)).toThrow(RangeError);
    expect(() => formatDuration(Number.NaN)).toThrow(RangeError);
  });
});

describe("formatLevel", () => {
  it("returns Ukrainian labels for every level", () => {
    expect(formatLevel("BEGINNER")).toBe("Beginner");
    expect(formatLevel("INTERMEDIATE")).toBe("Intermediate");
    expect(formatLevel("ADVANCED")).toBe("Advanced");
  });
});

describe("formatCourseType", () => {
  it("labels a course by price (ТЗ, розділ 8: «тип курсу»)", () => {
    expect(formatCourseType(0)).toBe("Free");
    expect(formatCourseType(1500)).toBe("Paid");
  });
});
