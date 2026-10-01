import { describe, expect, it } from "vitest";
import { summarizeUserLearning } from "./admin-user-profile";

// Профіль користувача в адмін-панелі (ТЗ, розділ 17: «переглядати профіль»).
describe("summarizeUserLearning", () => {
  it("computes per-course progress and totals", () => {
    const summary = summarizeUserLearning([
      { courseId: "a", status: "ACTIVE", completedLessons: 3, totalLessons: 4 },
      { courseId: "b", status: "COMPLETED", completedLessons: 5, totalLessons: 5 },
      { courseId: "c", status: "ACTIVE", completedLessons: 0, totalLessons: 0 },
    ]);
    expect(summary.courses.map((course) => course.percent)).toEqual([75, 100, 0]);
    expect(summary).toMatchObject({ enrolled: 3, completed: 1, inProgress: 2 });
  });

  it("does not let stale completions exceed 100 %", () => {
    const summary = summarizeUserLearning([{ courseId: "a", status: "ACTIVE", completedLessons: 6, totalLessons: 4 }]);
    expect(summary.courses[0].percent).toBe(100);
  });

  it("handles a user without enrollments", () => {
    expect(summarizeUserLearning([])).toEqual({ courses: [], enrolled: 0, completed: 0, inProgress: 0 });
  });
});
