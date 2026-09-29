import { describe, expect, it } from "vitest";
import { dedupeCategoryNames, sortCategoryNames } from "./categories";

// Тести — специфікація для Епіка 3 "Категорії" (docs/07-task-backlog.md).
// Сортування — за українським алфавітом, а не за кодовою точкою Unicode
// (інакше "ґ" і "і" опиняються не там, де очікує носій мови).

describe("sortCategoryNames", () => {
  it("sorts distinct first letters in Ukrainian alphabetical order", () => {
    const input = ["Юрист", "Академія", "Ґанок", "Європа", "Інститут", "Їжа", "Бізнес"];
    expect(sortCategoryNames(input)).toEqual([
      "Академія",
      "Бізнес",
      "Ґанок",
      "Європа",
      "Інститут",
      "Їжа",
      "Юрист",
    ]);
  });

  it("compares the second letter when first letters match", () => {
    const input = ["острів", "Океан", "Озеро"];
    expect(sortCategoryNames(input)).toEqual(["Озеро", "Океан", "острів"]);
  });

  it("is case-insensitive when comparing", () => {
    expect(sortCategoryNames(["бізнес", "Академія"])).toEqual(["Академія", "бізнес"]);
  });

  it("does not mutate the input array", () => {
    const input = ["Бізнес", "Академія"];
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
    const input = ["  IT", "Бізнес", "it", "Бізнес", "IT ", "Data Science"];
    expect(dedupeCategoryNames(input)).toEqual(["IT", "Бізнес", "Data Science"]);
  });

  it("returns an empty array for empty input", () => {
    expect(dedupeCategoryNames([])).toEqual([]);
  });

  it("keeps all entries when none repeat", () => {
    expect(dedupeCategoryNames(["Бізнес", "IT", "Освіта"])).toEqual([
      "Бізнес",
      "IT",
      "Освіта",
    ]);
  });
});
