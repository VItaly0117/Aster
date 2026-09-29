import { describe, expect, it } from "vitest";
import { countCompletedModules, summarizeCourseProgress, type CourseModuleOutline } from "./dashboard";

// Тести — специфікація для Епіка 2 "Особистий кабінет" (docs/07-task-backlog.md):
// % проходження, кількість завершених модулів, "Продовжити навчання".

const modules: CourseModuleOutline[] = [
  { id: "m1", lessonIds: ["l1", "l2"] },
  { id: "m2", lessonIds: ["l3"] },
  { id: "m3", lessonIds: ["l4", "l5"] },
];

describe("countCompletedModules", () => {
  it("counts a module whose lessons are all completed", () => {
    expect(countCompletedModules(modules, ["l1", "l2"])).toBe(1);
  });

  it("does not count a partially completed module", () => {
    expect(countCompletedModules(modules, ["l1", "l4"])).toBe(0);
  });

  it("counts every module when all lessons are completed", () => {
    expect(countCompletedModules(modules, ["l1", "l2", "l3", "l4", "l5"])).toBe(3);
  });

  it("does not depend on the order in which lessons were completed", () => {
    expect(countCompletedModules(modules, ["l3", "l2", "l1"])).toBe(2);
  });

  it("never counts a module without lessons as completed", () => {
    expect(countCompletedModules([{ id: "empty", lessonIds: [] }], ["l1"])).toBe(0);
  });

  it("returns 0 for a course without modules", () => {
    expect(countCompletedModules([], ["l1"])).toBe(0);
  });

  it("accepts any iterable of completed ids, including a Set", () => {
    expect(countCompletedModules(modules, new Set(["l3"]))).toBe(1);
  });
});

describe("summarizeCourseProgress", () => {
  it("summarizes a course in progress", () => {
    expect(summarizeCourseProgress(modules, ["l1", "l2", "l3"])).toEqual({
      totalLessons: 5,
      completedLessons: 3,
      percent: 60,
      totalModules: 3,
      completedModules: 2,
      nextLessonId: "l4",
    });
  });

  it("points to the first lesson in study order, not the first in the completed list", () => {
    expect(summarizeCourseProgress(modules, ["l3"]).nextLessonId).toBe("l1");
  });

  it("ignores completions of lessons from other courses", () => {
    const summary = summarizeCourseProgress(modules, ["l1", "other-course-lesson"]);
    expect(summary.completedLessons).toBe(1);
    expect(summary.percent).toBe(20);
  });

  it("ignores duplicate completion ids", () => {
    expect(summarizeCourseProgress(modules, ["l1", "l1"]).completedLessons).toBe(1);
  });

  it("returns 100% and no next lesson when everything is done", () => {
    const summary = summarizeCourseProgress(modules, ["l1", "l2", "l3", "l4", "l5"]);
    expect(summary.percent).toBe(100);
    expect(summary.nextLessonId).toBeNull();
  });

  it("handles a course with no lessons without dividing by zero", () => {
    expect(summarizeCourseProgress([], [])).toEqual({
      totalLessons: 0,
      completedLessons: 0,
      percent: 0,
      totalModules: 0,
      completedModules: 0,
      nextLessonId: null,
    });
  });
});
