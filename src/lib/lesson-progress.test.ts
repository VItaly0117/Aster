import { describe, expect, it } from "vitest";
import { getCourseCompletionState } from "./lesson-progress";

// Тести — специфікація для "Завершити урок" (Епік 7) і розрахунку прогресу (Епік 8).

const lessons = ["l1", "l2", "l3", "l4", "l5"];

describe("getCourseCompletionState", () => {
  it("reports progress and the first uncompleted lesson", () => {
    expect(getCourseCompletionState(lessons, ["l1", "l2"])).toEqual({
      progressPercent: 40,
      nextLessonId: "l3",
      courseCompleted: false,
    });
  });

  it("points back to a skipped lesson", () => {
    expect(getCourseCompletionState(lessons, ["l1", "l3"]).nextLessonId).toBe("l2");
  });

  it("marks the course completed when every lesson is done", () => {
    expect(getCourseCompletionState(lessons, ["l5", "l4", "l3", "l2", "l1"])).toEqual({
      progressPercent: 100,
      nextLessonId: null,
      courseCompleted: true,
    });
  });

  it("ignores completions from other courses and duplicates", () => {
    expect(getCourseCompletionState(lessons, ["l1", "l1", "other"])).toEqual({
      progressPercent: 20,
      nextLessonId: "l2",
      courseCompleted: false,
    });
  });

  it("does not mark a course without lessons as completed", () => {
    expect(getCourseCompletionState([], [])).toEqual({
      progressPercent: 0,
      nextLessonId: null,
      courseCompleted: false,
    });
  });
});
