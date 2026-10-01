import { describe, expect, it } from "vitest";
import type { CourseFilterInput } from "./catalog";
import { searchCatalog } from "./catalog-search";

function course(id: string, over: Partial<CourseFilterInput>): CourseFilterInput {
  return {
    id,
    title: id,
    description: "",
    instructorName: "",
    categoryName: "",
    level: "BEGINNER",
    price: 0,
    durationHours: 10,
    ratingAvg: 8,
    createdAt: "2026-01-01",
    studentsCount: 0,
    ...over,
  };
}

const courses: CourseFilterInput[] = [
  course("c1", { title: "Python для початківців", description: "Основи Python", instructorName: "Іван Петренко", categoryName: "Програмування", studentsCount: 500 }),
  course("c2", { title: "Просунутий JavaScript", description: "ES2023 та асинхронність", instructorName: "Олена Коваль", categoryName: "Програмування", studentsCount: 100 }),
  course("c3", { title: "Основи маркетингу", description: "Python не потрібен", instructorName: "Анна Мельник", categoryName: "Маркетинг", studentsCount: 900 }),
  course("c4", { title: "Об'єктно-орієнтоване програмування", description: "ООП", instructorName: "Марко Ґалан", categoryName: "Програмування", studentsCount: 50 }),
  course("c5", { title: "Дизайн інтерфейсів", description: "UI", instructorName: "Іван Петренко", categoryName: "IT", studentsCount: 10 }),
];

const base = { sort: "popular" as const, relevance: true, page: 1, pageSize: 12 };
const ids = (r: { courses: CourseFilterInput[] }) => r.courses.map((c) => c.id);

describe("searchCatalog: пошук", () => {
  it("з relevance: назва, що починається із запиту, вище за збіг в описі", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "python" }))).toEqual(["c1", "c3"]);
  });

  it("без relevance: порядок за вибраним сортуванням (popular)", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "python", relevance: false }))).toEqual(["c3", "c1"]);
  });

  it("знаходить крізь апострофи та ґ/г, у тому числі в імені викладача", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "обʼєкт" }))).toEqual(["c4"]);
    expect(ids(searchCatalog(courses, { ...base, search: "марко галан" }))).toEqual(["c4"]);
  });

  it("збіги лише за викладачем теж потрапляють у результат, після ранжованих", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "іван" }))).toEqual(["c1", "c5"]);
  });

  it("усі слова запиту мають зустрітися, можливо в різних полях (І-логіка)", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "python програмування" }))).toEqual(["c1"]);
  });

  it("регістр не важливий", () => {
    expect(ids(searchCatalog(courses, { ...base, search: "PYTHON" }))).toEqual(["c1", "c3"]);
  });

  it("порожній або пробільний запит не фільтрує і застосовує звичайне сортування, навіть із relevance", () => {
    const result = searchCatalog(courses, { ...base, search: "   ", sort: "name" });
    expect(ids(result)).toEqual(["c1", "c5", "c4", "c3", "c2"]);
  });

  it("нічого не знайдено: порожній результат без сторінок", () => {
    expect(searchCatalog(courses, { ...base, search: "zzz" })).toEqual({
      courses: [],
      page: 1,
      totalItems: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    });
  });

  it("не мутує вхідний масив", () => {
    const copy = [...courses];
    searchCatalog(courses, { ...base, search: "python" });
    expect(courses).toEqual(copy);
  });
});

describe("searchCatalog: пагінація", () => {
  const paged = { sort: "popular" as const, relevance: false, search: "", pageSize: 2 };

  it("друга сторінка: елементи, лічильники та прапорці", () => {
    const result = searchCatalog(courses, { ...paged, page: 2 });
    expect(ids(result)).toEqual(["c2", "c4"]);
    expect(result).toMatchObject({ page: 2, totalItems: 5, totalPages: 3, hasNext: true, hasPrev: true });
  });

  it("остання сторінка не має наступної", () => {
    const result = searchCatalog(courses, { ...paged, page: 3 });
    expect(ids(result)).toEqual(["c5"]);
    expect(result).toMatchObject({ page: 3, hasNext: false, hasPrev: true });
  });

  it("номер сторінки поза межами притискається до існуючої; некоректний → 1", () => {
    expect(searchCatalog(courses, { ...paged, page: 99 }).page).toBe(3);
    expect(searchCatalog(courses, { ...paged, page: 0 }).page).toBe(1);
    expect(searchCatalog(courses, { ...paged, page: Number.NaN }).page).toBe(1);
  });
});
