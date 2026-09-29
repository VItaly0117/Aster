import { describe, expect, it } from "vitest";
import { getTopCourses } from "./stats";

// Тести — специфікація для Епіка 15 "Статистика адміністратора" (docs/07-task-backlog.md):
// "найпопулярніші курси".

const courses = [
  { id: "c1", title: "Python" },
  { id: "c2", title: "JavaScript" },
  { id: "c3", title: "Data Science" },
];

describe("getTopCourses", () => {
  it("counts enrollments per course and sorts by count descending", () => {
    const enrolled = ["c1", "c2", "c1", "c3", "c1", "c2"];
    expect(getTopCourses(enrolled, courses, 10)).toEqual([
      { courseId: "c1", title: "Python", count: 3 },
      { courseId: "c2", title: "JavaScript", count: 2 },
      { courseId: "c3", title: "Data Science", count: 1 },
    ]);
  });

  it("respects the limit", () => {
    const enrolled = ["c1", "c2", "c1", "c3", "c1", "c2"];
    expect(getTopCourses(enrolled, courses, 2)).toEqual([
      { courseId: "c1", title: "Python", count: 3 },
      { courseId: "c2", title: "JavaScript", count: 2 },
    ]);
  });

  it("breaks ties by the order of the courses array", () => {
    expect(getTopCourses(["c3", "c2"], courses, 10)).toEqual([
      { courseId: "c2", title: "JavaScript", count: 1 },
      { courseId: "c3", title: "Data Science", count: 1 },
    ]);
  });

  it("ignores enrollment ids that are not in the courses list", () => {
    expect(getTopCourses(["zzz", "c1", "zzz"], courses, 10)).toEqual([
      { courseId: "c1", title: "Python", count: 1 },
    ]);
  });

  it("omits courses with zero enrollments", () => {
    expect(getTopCourses(["c2"], courses, 10)).toEqual([
      { courseId: "c2", title: "JavaScript", count: 1 },
    ]);
  });

  it("returns an empty array when there are no enrollments", () => {
    expect(getTopCourses([], courses, 10)).toEqual([]);
  });

  it("returns an empty array for a zero or negative limit", () => {
    expect(getTopCourses(["c1"], courses, 0)).toEqual([]);
    expect(getTopCourses(["c1"], courses, -3)).toEqual([]);
  });
});
