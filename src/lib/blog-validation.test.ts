import { describe, expect, it } from "vitest";
import { validateBlogPost } from "./blog-validation";

// Тести — специфікація для Епіка 17 "Блог" (docs/07-task-backlog.md): адмін створює/редагує статтю.

describe("validateBlogPost", () => {
  it("accepts a valid post and returns trimmed values with a null category", () => {
    expect(validateBlogPost({ title: "  Заголовок  ", body: "  Текст статті  " })).toEqual({
      ok: true,
      value: { title: "Заголовок", body: "Текст статті", category: null },
    });
  });

  it("trims a provided category", () => {
    const result = validateBlogPost({ title: "T", body: "B", category: "  IT " });
    expect(result).toEqual({ ok: true, value: { title: "T", body: "B", category: "IT" } });
  });

  it("turns an empty, whitespace-only or null category into null", () => {
    for (const category of ["", "   ", null, undefined]) {
      const result = validateBlogPost({ title: "T", body: "B", category });
      expect(result).toEqual({ ok: true, value: { title: "T", body: "B", category: null } });
    }
  });

  it("requires a title", () => {
    expect(validateBlogPost({ title: "   ", body: "B" })).toEqual({
      ok: false,
      errors: { title: "required" },
    });
  });

  it("requires a body", () => {
    expect(validateBlogPost({ title: "T", body: "" })).toEqual({
      ok: false,
      errors: { body: "required" },
    });
  });

  it("reports several errors at once", () => {
    expect(validateBlogPost({ title: "", body: "" })).toEqual({
      ok: false,
      errors: { title: "required", body: "required" },
    });
  });

  it("allows a title of exactly 120 characters and rejects 121", () => {
    expect(validateBlogPost({ title: "a".repeat(120), body: "B" }).ok).toBe(true);
    expect(validateBlogPost({ title: "a".repeat(121), body: "B" })).toEqual({
      ok: false,
      errors: { title: "too_long" },
    });
  });

  it("allows a category of exactly 40 characters and rejects 41", () => {
    expect(validateBlogPost({ title: "T", body: "B", category: "a".repeat(40) }).ok).toBe(true);
    expect(validateBlogPost({ title: "T", body: "B", category: "a".repeat(41) })).toEqual({
      ok: false,
      errors: { category: "too_long" },
    });
  });

  it("measures lengths after trimming", () => {
    const title = "a".repeat(120);
    expect(validateBlogPost({ title: `  ${title}  `, body: "B" }).ok).toBe(true);
  });
});
