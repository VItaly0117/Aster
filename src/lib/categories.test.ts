import { describe, expect, it } from "vitest";
import { dedupeCategoryNames, sortCategoryNames } from "./categories";

// Тести — специфікація для Епіка 3 "Категорії" (docs/07-task-backlog.md).
// Назви категорій англійською: сортування за алфавітом без урахування регістру, числа за зростанням.

describe("sortCategoryNames", () => {
  it("sorts names alphabetically", () => {
    const input = ["Marketing", "Business", "AI & Data", "English", "Programming"];
    expect(sortCategoryNames(input)).toEqual(["AI & Data", "Business", "English", "Marketing", "Programming"]);
  });

  it("compares the second letter when first letters match", () => {
    const input = ["Operations", "Ocean", "Office"];
    expect(sortCategoryNames(input)).toEqual(["Ocean", "Office", "Operations"]);
  });

  it("is case-insensitive when comparing", () => {
    expect(sortCategoryNames(["business", "Academy"])).toEqual(["Academy", "business"]);
  });

  it("puts numbers in natural order", () => {
    expect(sortCategoryNames(["Level 10", "Level 2"])).toEqual(["Level 2", "Level 10"]);
  });

  it("does not mutate the input array", () => {
    const input = ["Business", "Academy"];
    const copy = [...input];
    sortCategoryNames(input);
    expect(input).toEqual(copy);
  });

  it("returns an empty array for empty input", () => {
    expect(sortCategoryNames([])).toEqual([]);
  });
});

describe("dedupeCategoryNames", () => {
  it("removes case-insensitive duplicates, keeping the first occurrence trimmed", () => {
    const input = ["  IT", "Business", "it", "Business", "IT ", "Data Science"];
    expect(dedupeCategoryNames(input)).toEqual(["IT", "Business", "Data Science"]);
  });

  it("returns an empty array for empty input", () => {
    expect(dedupeCategoryNames([])).toEqual([]);
  });

  it("keeps all entries when none repeat", () => {
    expect(dedupeCategoryNames(["Business", "IT", "Education"])).toEqual(["Business", "IT", "Education"]);
  });
});
