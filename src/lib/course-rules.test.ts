import { describe, expect, it } from "vitest";
import { canDeleteCourse, canDeleteReference, canPublishCourse } from "./course-rules";

// Тести — специфікація правил публікації та видалення (Епік 14, частина 1; Епік 3).

describe("canPublishCourse", () => {
  it("allows a course with a module that has a lesson", () => {
    expect(canPublishCourse([{ lessonCount: 0 }, { lessonCount: 2 }])).toEqual({ ok: true });
  });

  it("rejects a course without modules", () => {
    expect(canPublishCourse([])).toMatchObject({ ok: false, message: expect.stringContaining("modules") });
  });

  it("rejects a course whose modules have no lessons", () => {
    expect(canPublishCourse([{ lessonCount: 0 }, { lessonCount: 0 }])).toMatchObject({
      ok: false,
      message: expect.stringContaining("lesson"),
    });
  });
});

describe("canDeleteCourse", () => {
  it("allows deleting a course nobody enrolled in", () => {
    expect(canDeleteCourse({ enrollmentCount: 0, isPublished: false })).toEqual({ ok: true });
  });

  it("refuses to delete a course with enrollments and suggests unpublishing", () => {
    const result = canDeleteCourse({ enrollmentCount: 3, isPublished: true });
    expect(result).toMatchObject({ ok: false, suggestUnpublish: true });
    expect(!result.ok && result.message).toContain("3");
  });

  it("does not suggest unpublishing an already unpublished course", () => {
    expect(canDeleteCourse({ enrollmentCount: 1, isPublished: false })).toMatchObject({
      ok: false,
      suggestUnpublish: false,
    });
  });
});

describe("canDeleteReference", () => {
  it("allows deleting a category or instructor without courses", () => {
    expect(canDeleteReference("category", 0)).toEqual({ ok: true });
    expect(canDeleteReference("instructor", 0)).toEqual({ ok: true });
  });

  it("refuses to delete a category that still has courses", () => {
    expect(canDeleteReference("category", 2)).toMatchObject({ ok: false, message: expect.stringContaining("2") });
  });

  it("refuses to delete an instructor that still has courses", () => {
    expect(canDeleteReference("instructor", 1)).toMatchObject({ ok: false });
  });
});
