import { describe, expect, it } from "vitest";
import { validateLessonForm, validateMaterialForm, validateModuleTitle } from "./lesson-validation";

// Тести — специфікація форм модуля, уроку й матеріалу в адмінці (Епік 14, частина 2).

describe("validateModuleTitle", () => {
  it("accepts and normalizes a title", () => {
    expect(validateModuleTitle("  Вступ   до SQL ")).toEqual({ ok: true, title: "Вступ до SQL" });
  });

  it("rejects an empty or too long title", () => {
    expect(validateModuleTitle(" ")).toMatchObject({ ok: false });
    expect(validateModuleTitle("я".repeat(201))).toMatchObject({ ok: false });
    expect(validateModuleTitle(undefined)).toMatchObject({ ok: false });
  });
});

describe("validateLessonForm", () => {
  it("accepts a TEXT lesson with non-empty text", () => {
    expect(validateLessonForm({ title: "Змінні", contentType: "TEXT", content: "  Змінна — це ім'я.  " })).toEqual({
      success: true,
      data: { title: "Змінні", contentType: "TEXT", content: "Змінна — це ім'я." },
    });
  });

  it("rejects a TEXT lesson with empty text", () => {
    expect(validateLessonForm({ title: "Змінні", contentType: "TEXT", content: "   " })).toMatchObject({
      success: false,
      fieldErrors: { content: expect.any(String) },
    });
  });

  it("accepts a VIDEO lesson with a YouTube link that getYouTubeEmbedUrl understands", () => {
    for (const url of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ"]) {
      expect(validateLessonForm({ title: "Відео", contentType: "VIDEO", content: ` ${url} ` })).toEqual({
        success: true,
        data: { title: "Відео", contentType: "VIDEO", content: url },
      });
    }
  });

  it("rejects a VIDEO lesson with a non-YouTube or malformed link", () => {
    for (const content of ["https://vimeo.com/123", "https://youtube.com/watch?v=short", "not a url", ""]) {
      expect(validateLessonForm({ title: "Відео", contentType: "VIDEO", content })).toMatchObject({
        success: false,
        fieldErrors: { content: expect.stringContaining("YouTube") },
      });
    }
  });

  it("accepts a PRESENTATION lesson only with an https link", () => {
    expect(
      validateLessonForm({ title: "Слайди", contentType: "PRESENTATION", content: "https://docs.google.com/presentation/d/1" }),
    ).toMatchObject({ success: true });
    for (const content of ["http://example.com/slides", "javascript:alert(1)", "slides.pdf"]) {
      expect(validateLessonForm({ title: "Слайди", contentType: "PRESENTATION", content })).toMatchObject({
        success: false,
        fieldErrors: { content: expect.stringContaining("https") },
      });
    }
  });

  it("rejects an unknown content type and a missing title", () => {
    expect(validateLessonForm({ title: "", contentType: "AUDIO", content: "x" })).toMatchObject({
      success: false,
      fieldErrors: { title: expect.any(String), contentType: expect.any(String) },
    });
  });
});

describe("validateMaterialForm", () => {
  it("accepts a titled http(s) link with an optional type", () => {
    expect(validateMaterialForm({ title: " Конспект ", fileUrl: "https://example.com/notes.pdf", fileType: " pdf " })).toEqual({
      success: true,
      data: { title: "Конспект", fileUrl: "https://example.com/notes.pdf", fileType: "PDF" },
    });
    const noType = validateMaterialForm({ title: "Дані", fileUrl: "http://example.com/data.csv", fileType: "" });
    expect(noType.success && noType.data.fileType).toBeNull();
  });

  it("rejects a missing title or a non-http link", () => {
    expect(validateMaterialForm({ title: "", fileUrl: "javascript:alert(1)" })).toMatchObject({
      success: false,
      fieldErrors: { title: expect.any(String), fileUrl: expect.any(String) },
    });
  });
});
