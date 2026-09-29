import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

// Тести — специфікація для утиліти slugify, що використовується для категорій
// (Епік 3, docs/07-task-backlog.md) та (за потреби) для інших сутностей з "name".

describe("slugify", () => {
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("transliterates Ukrainian Cyrillic to Latin", () => {
    expect(slugify("Штучний інтелект")).toBe("shtuchnyi-intelekt");
  });

  it("transliterates Ukrainian-specific letters ї, ґ, и correctly", () => {
    expect(slugify("Їжак і ґудзик")).toBe("izhak-i-gudzyk");
  });

  it("collapses multiple separators into a single hyphen", () => {
    expect(slugify("Data   Science!!!")).toBe("data-science");
  });

  it("strips leading and trailing hyphens", () => {
    expect(slugify("  -Особистий розвиток- ")).toBe("osobystyi-rozvytok");
  });

  it("removes characters that are not letters, digits or hyphens", () => {
    expect(slugify("C++ & .NET / Q&A")).toBe("c-net-q-a");
  });

  it("keeps digits", () => {
    expect(slugify("Python 3.12")).toBe("python-3-12");
  });

  it("returns an empty string for input with no sluggable characters", () => {
    expect(slugify("!!!")).toBe("");
  });

  it("is idempotent (slugifying an already-slugified string returns the same string)", () => {
    const once = slugify("Професійний розвиток");
    expect(slugify(once)).toBe(once);
  });
});
