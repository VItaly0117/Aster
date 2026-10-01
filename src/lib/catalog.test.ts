import { describe, expect, it } from "vitest";
import { filterCourses, orderBySearchRelevance, sortCourses, type CourseFilterInput } from "./catalog";

// Тести — специфікація для Епіка 4 "Каталог курсів" (docs/07-task-backlog.md).
// Правила пошуку/фільтрів/сортування — ТЗ, розділи 5, 6, 7.

const courses: CourseFilterInput[] = [
  {
    id: "c1",
    title: "Python для початківців",
    description: "Основи Python",
    instructorName: "Іван Петренко",
    categoryName: "Програмування",
    level: "BEGINNER",
    price: 0,
    durationHours: 12,
    ratingAvg: 9.2,
    createdAt: "2026-01-10",
    studentsCount: 500,
  },
  {
    id: "c2",
    title: "Просунутий JavaScript",
    description: "ES2023 та асинхронність",
    instructorName: "Олена Коваль",
    categoryName: "Програмування",
    level: "ADVANCED",
    price: 1500,
    durationHours: 25,
    ratingAvg: 8.5,
    createdAt: "2026-03-15",
    studentsCount: 120,
  },
  {
    id: "c3",
    title: "Основи бізнес-аналізу",
    description: "Вимоги та процеси",
    instructorName: "Марія Іванова",
    categoryName: "Бізнес",
    level: "BEGINNER",
    price: 2000,
    durationHours: 8,
    ratingAvg: 7.9,
    createdAt: "2026-02-01",
    studentsCount: 300,
  },
  {
    id: "c4",
    title: "Англійська для IT",
    description: "Технічна лексика",
    instructorName: "Іван Петренко",
    categoryName: "Англійська мова",
    level: "INTERMEDIATE",
    price: 0,
    durationHours: 4,
    ratingAvg: 9.6,
    createdAt: "2026-04-01",
    studentsCount: 800,
  },
  {
    id: "c5",
    title: "Data Science з нуля",
    description: "Python, статистика, ML",
    instructorName: "Олена Коваль",
    categoryName: "Data Science",
    level: "INTERMEDIATE",
    price: 3000,
    durationHours: 40,
    ratingAvg: 8.9,
    createdAt: "2025-12-20",
    studentsCount: 150,
  },
];

const ids = (list: CourseFilterInput[]) => list.map((c) => c.id);

describe("filterCourses", () => {
  it("matches by title OR description substring, case-insensitively", () => {
    expect(ids(filterCourses(courses, { search: "python" }))).toEqual(["c1", "c5"]);
  });

  it("matches by instructor name", () => {
    expect(ids(filterCourses(courses, { search: "Іван Петренко" }))).toEqual(["c1", "c4"]);
  });

  it("matches by category name", () => {
    expect(ids(filterCourses(courses, { search: "бізнес" }))).toEqual(["c3"]);
  });

  it("treats an empty or whitespace-only search as no filter", () => {
    expect(ids(filterCourses(courses, { search: "   " }))).toEqual(
      ids(courses),
    );
  });

  it("filters by exact category, case-insensitively", () => {
    expect(ids(filterCourses(courses, { category: "програмування" }))).toEqual([
      "c1",
      "c2",
    ]);
  });

  it("filters free vs paid courses", () => {
    expect(ids(filterCourses(courses, { type: "free" }))).toEqual(["c1", "c4"]);
    expect(ids(filterCourses(courses, { type: "paid" }))).toEqual(["c2", "c3", "c5"]);
  });

  it("filters by level", () => {
    expect(ids(filterCourses(courses, { level: "BEGINNER" }))).toEqual(["c1", "c3"]);
  });

  it("filters by duration bucket: under5 is strictly less than 5 hours", () => {
    expect(ids(filterCourses(courses, { durationBucket: "under5" }))).toEqual(["c4"]);
  });

  it("filters by duration bucket: 5to20 is inclusive on both ends", () => {
    expect(ids(filterCourses(courses, { durationBucket: "5to20" }))).toEqual([
      "c1",
      "c3",
    ]);
  });

  it("filters by duration bucket: over20 is strictly greater than 20 hours", () => {
    expect(ids(filterCourses(courses, { durationBucket: "over20" }))).toEqual([
      "c2",
      "c5",
    ]);
  });

  it("filters by rating bucket: 9to10 is inclusive on both ends", () => {
    expect(ids(filterCourses(courses, { ratingBucket: "9to10" }))).toEqual([
      "c1",
      "c4",
    ]);
  });

  it("filters by rating bucket: 8to9 includes 8 but excludes 9", () => {
    expect(ids(filterCourses(courses, { ratingBucket: "8to9" }))).toEqual([
      "c2",
      "c5",
    ]);
  });

  it("filters by rating bucket: 7to8 includes 7 but excludes 8", () => {
    expect(ids(filterCourses(courses, { ratingBucket: "7to8" }))).toEqual(["c3"]);
  });

  it("combines multiple filters with AND logic", () => {
    expect(
      ids(filterCourses(courses, { category: "Програмування", type: "free" })),
    ).toEqual(["c1"]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterCourses(courses, { search: "нічого-такого" })).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const copy = [...courses];
    filterCourses(courses, { search: "python" });
    expect(courses).toEqual(copy);
  });
});

describe("sortCourses", () => {
  it("sorts by popularity (studentsCount) descending", () => {
    expect(ids(sortCourses(courses, "popular"))).toEqual([
      "c4",
      "c1",
      "c3",
      "c5",
      "c2",
    ]);
  });

  it("sorts by rating descending", () => {
    expect(ids(sortCourses(courses, "rating"))).toEqual(["c4", "c1", "c5", "c2", "c3"]);
  });

  it("sorts by name using plain lowercase comparison (not locale collation)", () => {
    expect(ids(sortCourses(courses, "name"))).toEqual(["c5", "c1", "c4", "c3", "c2"]);
  });

  it("sorts by newest (createdAt) descending", () => {
    expect(ids(sortCourses(courses, "newest"))).toEqual([
      "c4",
      "c2",
      "c3",
      "c1",
      "c5",
    ]);
  });

  it("sorts by price ascending, keeping equal prices in original order", () => {
    expect(ids(sortCourses(courses, "price-asc"))).toEqual([
      "c1",
      "c4",
      "c2",
      "c3",
      "c5",
    ]);
  });

  it("sorts by price descending, keeping equal prices in original order", () => {
    expect(ids(sortCourses(courses, "price-desc"))).toEqual([
      "c5",
      "c3",
      "c2",
      "c1",
      "c4",
    ]);
  });

  it("does not mutate the input array", () => {
    const copy = [...courses];
    sortCourses(courses, "popular");
    expect(courses).toEqual(copy);
  });
});

describe("search normalization and relevance", () => {
  const withApostrophe: CourseFilterInput = {
    ...courses[0],
    id: "c9",
    title: "Об'єктно-орієнтоване програмування",
    description: "ООП",
    instructorName: "Марко Ґалан",
    categoryName: "Програмування",
  };

  it("finds a title across apostrophe variants and ґ/г", () => {
    expect(ids(filterCourses([withApostrophe], { search: "обʼєкт" }))).toEqual(["c9"]);
    expect(ids(filterCourses([withApostrophe], { search: "Марко Галан" }))).toEqual(["c9"]);
  });

  it("orders by relevance: a title that starts with the query comes first", () => {
    const found = filterCourses(courses, { search: "python" });
    expect(ids(orderBySearchRelevance(found, "python"))).toEqual(["c1", "c5"]);
  });

  it("keeps instructor-only matches (the filter let them through) after ranked ones", () => {
    const found = filterCourses(courses, { search: "Іван" });
    expect(ids(orderBySearchRelevance(found, "Іван")).sort()).toEqual(ids(found).sort());
  });

  it("does not mutate its input and returns original course objects", () => {
    const found = filterCourses(courses, { search: "python" });
    const copy = [...found];
    const ordered = orderBySearchRelevance(found, "python");
    expect(found).toEqual(copy);
    expect(ordered[0]).toBe(found.find((c) => c.id === "c1"));
  });
});
