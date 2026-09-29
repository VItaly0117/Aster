import { describe, expect, it } from "vitest";
import { getNextLessonId } from "./lessons";

// Тести — специфікація для Епіка 7 "Модулі та уроки" (docs/07-task-backlog.md).
// ТЗ, розділ 11: після завершення уроку система відкриває наступний урок.

describe("getNextLessonId", () => {
  it("returns the first lesson when nothing is completed yet", () => {
    expect(getNextLessonId(["l1", "l2", "l3"], [])).toBe("l1");
  });

  it("returns the next lesson after the completed one", () => {
    expect(getNextLessonId(["l1", "l2", "l3"], ["l1"])).toBe("l2");
  });

  it("returns null when every lesson is completed", () => {
    expect(getNextLessonId(["l1", "l2", "l3"], ["l1", "l2", "l3"])).toBeNull();
  });

  it("returns the first UNCOMPLETED lesson in order, even if a later one is done", () => {
    expect(getNextLessonId(["l1", "l2", "l3"], ["l2"])).toBe("l1");
  });

  it("returns null for an empty lesson list", () => {
    expect(getNextLessonId([], [])).toBeNull();
  });

  it("ignores completed ids that aren't in the lesson list", () => {
    expect(getNextLessonId(["l1"], ["l1", "l2"])).toBeNull();
  });

  it("does not mutate either input array", () => {
    const lessons = ["l1", "l2"];
    const completed = ["l1"];
    const lessonsCopy = [...lessons];
    const completedCopy = [...completed];
    getNextLessonId(lessons, completed);
    expect(lessons).toEqual(lessonsCopy);
    expect(completed).toEqual(completedCopy);
  });
});
