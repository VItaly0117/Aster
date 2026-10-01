import { describe, expect, it } from "vitest";
import { buildCourseListHref, parseCourseListParams, toCourseWhereInput } from "./admin-course-list";

// Тести — специфікація таблиці курсів адмінки (Епік 14): пошук, статус, сторінка в GET.

describe("parseCourseListParams", () => {
  it("reads search, status and page", () => {
    expect(parseCourseListParams({ q: " python ", status: "draft", page: "2" })).toEqual({
      filters: { search: "python", published: false },
      page: 2,
    });
    expect(parseCourseListParams({ status: "published" }).filters).toEqual({ published: true });
  });

  it("ignores unknown values", () => {
    expect(parseCourseListParams({ status: "archived", page: "0", q: "  " })).toEqual({ filters: {}, page: 1 });
  });
});

describe("toCourseWhereInput", () => {
  it("returns no condition without filters", () => {
    expect(toCourseWhereInput({})).toEqual({});
  });

  it("searches the title case-insensitively and filters by status", () => {
    expect(toCourseWhereInput({ search: "Python", published: true })).toEqual({
      AND: [{ isPublished: true }, { title: { contains: "Python", mode: "insensitive" } }],
    });
  });
});

describe("buildCourseListHref", () => {
  it("keeps filters and omits page 1", () => {
    expect(buildCourseListHref({ search: "sql", published: false }, 1)).toBe("/admin/courses?q=sql&status=draft");
    expect(buildCourseListHref({}, 3)).toBe("/admin/courses?page=3");
  });

  it("round-trips through parseCourseListParams", () => {
    const filters = { search: "git", published: true };
    const query = Object.fromEntries(new URL(buildCourseListHref(filters, 2), "http://x").searchParams);
    expect(parseCourseListParams(query)).toEqual({ filters, page: 2 });
  });
});
