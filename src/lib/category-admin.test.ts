import { describe, expect, it } from "vitest";
import { isDuplicateCategoryName, normalizeCategoryName, uniqueSlug, validateCategoryName } from "./category-admin";

// Тести — специфікація довідника категорій в адмінці (Епік 3, адмінська частина).

describe("normalizeCategoryName", () => {
  it("trims and collapses inner whitespace", () => {
    expect(normalizeCategoryName("  Штучний    інтелект ")).toBe("Штучний інтелект");
  });
});

describe("validateCategoryName", () => {
  it("accepts a normal name and returns it normalized", () => {
    expect(validateCategoryName("  Data   Science ")).toEqual({ ok: true, name: "Data Science" });
  });

  it("rejects an empty or whitespace-only name", () => {
    expect(validateCategoryName("   ")).toMatchObject({ ok: false });
    expect(validateCategoryName(null)).toMatchObject({ ok: false });
  });

  it("rejects a name longer than 100 characters", () => {
    expect(validateCategoryName("я".repeat(101))).toMatchObject({ ok: false });
  });

  it("rejects a name that produces an empty slug", () => {
    expect(validateCategoryName("!!!")).toMatchObject({ ok: false });
  });
});

describe("isDuplicateCategoryName", () => {
  const existing = [
    { id: "c1", name: "Бізнес" },
    { id: "c2", name: "Data Science" },
  ];

  it("detects a duplicate case-insensitively after normalization", () => {
    expect(isDuplicateCategoryName("  бізнес ", existing)).toBe(true);
    expect(isDuplicateCategoryName("data  science", existing)).toBe(true);
  });

  it("does not flag a new name", () => {
    expect(isDuplicateCategoryName("Маркетинг", existing)).toBe(false);
  });

  it("ignores the category being renamed (keeping its own name is fine)", () => {
    expect(isDuplicateCategoryName("БІЗНЕС", existing, "c1")).toBe(false);
    expect(isDuplicateCategoryName("Бізнес", existing, "c2")).toBe(true);
  });
});

describe("uniqueSlug", () => {
  it("uses the plain slug when it is free", () => {
    expect(uniqueSlug("Штучний інтелект", new Set())).toBe("shtuchnyi-intelekt");
  });

  it("appends the first free numeric suffix on a clash", () => {
    expect(uniqueSlug("IT", new Set(["it", "it-2"]))).toBe("it-3");
  });

  it("falls back to 'category' when the name has no sluggable characters", () => {
    expect(uniqueSlug("!!!", new Set())).toBe("category");
  });
});
