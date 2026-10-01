import { describe, expect, it } from "vitest";
import { canDeleteContent } from "./content-rules";

// Тести — специфікація видалення модуля/уроку (Епік 14). Узгоджено з правилом курсу з PR 2:
// дані студентів не знищуємо, опублікований курс не лишаємо без уроків.

const empty = { completionCount: 0, attemptCount: 0, submissionCount: 0, courseIsPublished: false, remainingLessonCount: 3 };

describe("canDeleteContent", () => {
  it("allows deleting content without student data", () => {
    expect(canDeleteContent("lesson", empty)).toEqual({ ok: true });
  });

  it("refuses when students completed the lesson(s)", () => {
    const result = canDeleteContent("lesson", { ...empty, completionCount: 4 });
    expect(result).toMatchObject({ ok: false });
    expect(!result.ok && result.message).toContain("4");
  });

  it("refuses a module whose test has attempts or whose assignments have answers", () => {
    expect(canDeleteContent("module", { ...empty, attemptCount: 2 })).toMatchObject({ ok: false });
    expect(canDeleteContent("module", { ...empty, submissionCount: 1 })).toMatchObject({ ok: false });
  });

  it("refuses to leave a published course without lessons", () => {
    expect(canDeleteContent("module", { ...empty, courseIsPublished: true, remainingLessonCount: 0 })).toMatchObject({
      ok: false,
      message: expect.stringContaining("публікації"),
    });
  });

  it("allows emptying a draft course", () => {
    expect(canDeleteContent("module", { ...empty, courseIsPublished: false, remainingLessonCount: 0 })).toEqual({ ok: true });
  });
});
