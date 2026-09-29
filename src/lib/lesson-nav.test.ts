import { describe, expect, it } from "vitest";
import { canViewLesson, getPrevNextLessonIds } from "./lesson-nav";

// Тести — специфікація для Епіка 7: "Наступний урок" / "Попередній урок".

const lessons = ["l1", "l2", "l3", "l4"];

describe("getPrevNextLessonIds", () => {
  it("has no previous lesson for the first lesson", () => {
    expect(getPrevNextLessonIds(lessons, "l1")).toEqual({ prevLessonId: null, nextLessonId: "l2" });
  });

  it("returns both neighbours for a lesson in the middle", () => {
    expect(getPrevNextLessonIds(lessons, "l3")).toEqual({ prevLessonId: "l2", nextLessonId: "l4" });
  });

  it("has no next lesson for the last lesson", () => {
    expect(getPrevNextLessonIds(lessons, "l4")).toEqual({ prevLessonId: "l3", nextLessonId: null });
  });

  it("returns nulls for an unknown lesson id", () => {
    expect(getPrevNextLessonIds(lessons, "missing")).toEqual({ prevLessonId: null, nextLessonId: null });
  });

  it("returns nulls for the only lesson of a course", () => {
    expect(getPrevNextLessonIds(["only"], "only")).toEqual({ prevLessonId: null, nextLessonId: null });
  });

  it("returns nulls for an empty course", () => {
    expect(getPrevNextLessonIds([], "l1")).toEqual({ prevLessonId: null, nextLessonId: null });
  });
});

describe("canViewLesson", () => {
  it("lets an enrolled student in", () => {
    expect(canViewLesson("STUDENT", true)).toBe(true);
  });

  it("keeps a student who is not enrolled out", () => {
    expect(canViewLesson("STUDENT", false)).toBe(false);
  });

  it("lets an admin in without enrolling", () => {
    expect(canViewLesson("ADMIN", false)).toBe(true);
  });
});
