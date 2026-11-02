import { describe, expect, it } from "vitest";
import { validateCourseForm, parseLearningOutcomes } from "./course-validation";

// Тести — специфікація форми курсу в адмінці (Епік 14, частина 1).

const valid = {
  title: "Python for Beginners",
  shortDescription: "Перші кроки в програмуванні на Python.",
  fullDescription: "Курс для тих, хто ніколи не програмував. Змінні, умови, цикли, функції.",
  categoryId: "cat-1",
  instructorId: "inst-1",
  level: "BEGINNER",
  durationHours: "12",
  price: "1200",
  discountPrice: "",
  learningOutcomes: "Писати прості програми\n\nРозуміти цикли\n",
  imageUrl: "https://example.com/python.png",
};

describe("validateCourseForm", () => {
  it("accepts a valid course and converts types", () => {
    expect(validateCourseForm(valid)).toEqual({
      success: true,
      data: {
        title: "Python for Beginners",
        shortDescription: "Перші кроки в програмуванні на Python.",
        fullDescription: "Курс для тих, хто ніколи не програмував. Змінні, умови, цикли, функції.",
        categoryId: "cat-1",
        instructorId: "inst-1",
        level: "BEGINNER",
        durationHours: 12,
        price: 1200,
        discountPrice: null,
        isDiscounted: false,
        learningOutcomes: ["Писати прості програми", "Розуміти цикли"],
        imageUrl: "https://example.com/python.png",
      },
    });
  });

  it("treats empty optional selects and URL as null", () => {
    const result = validateCourseForm({ ...valid, categoryId: "", instructorId: "", imageUrl: "  " });
    expect(result.success && [result.data.categoryId, result.data.instructorId, result.data.imageUrl]).toEqual([
      null,
      null,
      null,
    ]);
  });

  it("requires title and both descriptions", () => {
    const result = validateCourseForm({ ...valid, title: "  ", shortDescription: "", fullDescription: "" });
    expect(!result.success && Object.keys(result.fieldErrors).sort()).toEqual([
      "fullDescription",
      "shortDescription",
      "title",
    ]);
  });

  it("enforces length limits", () => {
    const result = validateCourseForm({ ...valid, title: "ab", shortDescription: "x".repeat(301) });
    expect(!result.success && Object.keys(result.fieldErrors).sort()).toEqual(["shortDescription", "title"]);
  });

  it("rejects a negative or non-integer price", () => {
    expect(validateCourseForm({ ...valid, price: "-1" })).toMatchObject({ success: false, fieldErrors: { price: expect.any(String) } });
    expect(validateCourseForm({ ...valid, price: "12.5" })).toMatchObject({ success: false, fieldErrors: { price: expect.any(String) } });
    expect(validateCourseForm({ ...valid, price: "abc" })).toMatchObject({ success: false, fieldErrors: { price: expect.any(String) } });
  });

  it("accepts a free course (price 0)", () => {
    expect(validateCourseForm({ ...valid, price: "0" }).success).toBe(true);
  });

  it("accepts a discount lower than the price and marks the course discounted", () => {
    const result = validateCourseForm({ ...valid, price: "1200", discountPrice: "900" });
    expect(result.success && [result.data.discountPrice, result.data.isDiscounted]).toEqual([900, true]);
  });

  it("rejects a discount equal to or above the price", () => {
    for (const discountPrice of ["1200", "1500"]) {
      expect(validateCourseForm({ ...valid, price: "1200", discountPrice })).toEqual({
        success: false,
        fieldErrors: { discountPrice: "The discount price must be lower than the regular price" },
      });
    }
  });

  it("rejects a discount on a free course", () => {
    expect(validateCourseForm({ ...valid, price: "0", discountPrice: "0" })).toMatchObject({
      success: false,
      fieldErrors: { discountPrice: expect.any(String) },
    });
  });

  it("rejects an unknown level", () => {
    expect(validateCourseForm({ ...valid, level: "EXPERT" })).toMatchObject({
      success: false,
      fieldErrors: { level: expect.any(String) },
    });
  });

  it("rejects a cover that is not an http(s) URL", () => {
    for (const imageUrl of ["not a url", "javascript:alert(1)", "ftp://example.com/a.png"]) {
      expect(validateCourseForm({ ...valid, imageUrl })).toMatchObject({
        success: false,
        fieldErrors: { imageUrl: expect.any(String) },
      });
    }
  });

  it("rejects an unrealistic duration", () => {
    expect(validateCourseForm({ ...valid, durationHours: "-3" }).success).toBe(false);
    expect(validateCourseForm({ ...valid, durationHours: "100000" }).success).toBe(false);
  });

  it("rejects too many or too long learning outcomes", () => {
    const many = Array.from({ length: 21 }, (_, i) => `Результат ${i}`).join("\n");
    expect(validateCourseForm({ ...valid, learningOutcomes: many })).toMatchObject({
      success: false,
      fieldErrors: { learningOutcomes: expect.any(String) },
    });
    expect(validateCourseForm({ ...valid, learningOutcomes: "x".repeat(201) })).toMatchObject({
      success: false,
      fieldErrors: { learningOutcomes: expect.any(String) },
    });
  });

  it("does not crash on missing fields (forged form)", () => {
    expect(validateCourseForm({}).success).toBe(false);
  });
});

describe("parseLearningOutcomes", () => {
  it("splits lines, trims, drops empty lines and duplicates", () => {
    expect(parseLearningOutcomes("  A \r\n\nB\na\nC  ")).toEqual(["A", "B", "C"]);
  });

  it("returns an empty list for empty input", () => {
    expect(parseLearningOutcomes("")).toEqual([]);
    expect(parseLearningOutcomes(null)).toEqual([]);
  });
});
