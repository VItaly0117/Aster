import { describe, expect, it } from "vitest";
import { findSimilarCourses } from "./similar-courses";

const current = { id: "cur", title: "Поточний", categoryId: "cat1", instructorId: "i1", level: "BEGINNER", price: 0 };

function make(id: string, over: Partial<Record<string, unknown>> = {}) {
  return {
    id,
    title: id,
    categoryId: "other",
    instructorId: "other",
    level: "ADVANCED",
    price: 1000,
    isPublished: true,
    studentsCount: 0,
    ...over,
  } as Parameters<typeof findSimilarCourses>[1][number];
}

describe("findSimilarCourses", () => {
  it("рахує схожість: категорія 3, викладач 2, рівень 1, однаковий тип ціни (безкоштовний/платний) 1", () => {
    const candidates = [
      make("w", { level: "BEGINNER" }), // рівень = 1
      make("z", { instructorId: "i1" }), // викладач = 2
      make("y", { categoryId: "cat1" }), // категорія = 3
      make("x", { categoryId: "cat1", level: "BEGINNER", price: 0 }), // 3+1+1 = 5
      make("v"), // нічого спільного = 0
    ];
    expect(findSimilarCourses(current, candidates, { limit: 10 }).map((c) => c.id)).toEqual(["x", "y", "z", "w"]);
  });

  it("за замовчуванням повертає не більше 3", () => {
    const candidates = ["a", "b", "c", "d", "e"].map((id) => make(id, { categoryId: "cat1" }));
    expect(findSimilarCourses(current, candidates)).toHaveLength(3);
  });

  it("поважає limit", () => {
    const candidates = ["a", "b", "c"].map((id) => make(id, { categoryId: "cat1" }));
    expect(findSimilarCourses(current, candidates, { limit: 2 })).toHaveLength(2);
  });

  it("виключає поточний курс, неопубліковані та excludeIds", () => {
    const candidates = [
      make("cur", { categoryId: "cat1" }),
      make("draft", { categoryId: "cat1", isPublished: false }),
      make("enrolled", { categoryId: "cat1" }),
      make("ok", { categoryId: "cat1" }),
    ];
    expect(findSimilarCourses(current, candidates, { excludeIds: ["enrolled"] }).map((c) => c.id)).toEqual(["ok"]);
  });

  it("null-категорії та null-викладачі не вважаються спільними", () => {
    const cur = { ...current, categoryId: null, instructorId: null };
    const candidates = [make("n", { categoryId: null, instructorId: null, level: "ADVANCED", price: 1000 })];
    expect(findSimilarCourses(cur, candidates)).toEqual([]);
  });

  it("при однаковій оцінці: більше студентів вище, далі за назвою", () => {
    const candidates = [
      make("b", { categoryId: "cat1", studentsCount: 5, title: "Б" }),
      make("a", { categoryId: "cat1", studentsCount: 5, title: "А" }),
      make("popular", { categoryId: "cat1", studentsCount: 50, title: "Я" }),
    ];
    expect(findSimilarCourses(current, candidates).map((c) => c.id)).toEqual(["popular", "a", "b"]);
  });

  it("не мутує вхідний масив і зберігає додаткові поля", () => {
    const candidates = [make("a", { categoryId: "cat1", extra: 7 })];
    const copy = [...candidates];
    const result = findSimilarCourses(current, candidates);
    expect(candidates).toEqual(copy);
    expect((result[0] as unknown as { extra: number }).extra).toBe(7);
  });
});
