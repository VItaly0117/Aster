import { describe, expect, it } from "vitest";
import { paginate, resolvePageWindow } from "./pagination";

// Тести — специфікація для Епіка 4 (docs/07-task-backlog.md): порційне завантаження /
// "Показати ще" у каталозі.

const items = Array.from({ length: 10 }, (_, i) => i + 1); // 1..10

describe("paginate", () => {
  it("returns the first page", () => {
    expect(paginate(items, 1, 4)).toEqual({
      items: [1, 2, 3, 4],
      page: 1,
      pageSize: 4,
      totalItems: 10,
      totalPages: 3,
      hasNext: true,
      hasPrev: false,
    });
  });

  it("returns a partial last page", () => {
    expect(paginate(items, 3, 4)).toEqual({
      items: [9, 10],
      page: 3,
      pageSize: 4,
      totalItems: 10,
      totalPages: 3,
      hasNext: false,
      hasPrev: true,
    });
  });

  it("returns a middle page", () => {
    const result = paginate(items, 2, 4);
    expect(result.items).toEqual([5, 6, 7, 8]);
    expect(result.hasNext).toBe(true);
    expect(result.hasPrev).toBe(true);
  });

  it("clamps a page beyond the last page to the last page", () => {
    const result = paginate(items, 99, 4);
    expect(result.page).toBe(3);
    expect(result.items).toEqual([9, 10]);
  });

  it("normalizes page 0, negative and non-integer pages to page 1", () => {
    expect(paginate(items, 0, 4).page).toBe(1);
    expect(paginate(items, -2, 4).page).toBe(1);
    expect(paginate(items, 1.5, 4).page).toBe(1);
  });

  it("handles an empty list", () => {
    expect(paginate([], 1, 4)).toEqual({
      items: [],
      page: 1,
      pageSize: 4,
      totalItems: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    });
  });

  it("handles a list that exactly fills the pages", () => {
    const result = paginate([1, 2, 3, 4], 1, 2);
    expect(result.totalPages).toBe(2);
    expect(paginate([1, 2, 3, 4], 2, 2).items).toEqual([3, 4]);
  });

  it("throws a RangeError for an invalid pageSize", () => {
    expect(() => paginate(items, 1, 0)).toThrow(RangeError);
    expect(() => paginate(items, 1, -1)).toThrow(RangeError);
    expect(() => paginate(items, 1, 2.5)).toThrow(RangeError);
  });

  it("does not mutate the input array", () => {
    const copy = [...items];
    paginate(items, 2, 4);
    expect(items).toEqual(copy);
  });
});

// Серверна пагінація (адмін-таблиці, Епіки 13–14): вікно skip/take для Prisma замість
// вирізання вже завантаженого масиву.
describe("resolvePageWindow", () => {
  it("computes skip/take for a middle page", () => {
    expect(resolvePageWindow(45, 2, 20)).toEqual({
      page: 2,
      pageSize: 20,
      totalItems: 45,
      totalPages: 3,
      hasNext: true,
      hasPrev: true,
      skip: 20,
      take: 20,
    });
  });

  it("clamps a page beyond the end to the last page", () => {
    expect(resolvePageWindow(45, 99, 20)).toMatchObject({ page: 3, skip: 40, hasNext: false });
  });

  it("treats a non-integer or non-positive page as the first page", () => {
    expect(resolvePageWindow(45, 0, 20)).toMatchObject({ page: 1, skip: 0 });
    expect(resolvePageWindow(45, Number.NaN, 20)).toMatchObject({ page: 1, skip: 0 });
    expect(resolvePageWindow(45, 1.5, 20)).toMatchObject({ page: 1, skip: 0 });
  });

  it("returns page 1 with zero pages for an empty result", () => {
    expect(resolvePageWindow(0, 3, 20)).toMatchObject({ page: 1, totalPages: 0, skip: 0, hasNext: false, hasPrev: false });
  });

  it("agrees with paginate() on the same inputs", () => {
    const window = resolvePageWindow(items.length, 3, 4);
    const page = paginate(items, 3, 4);
    expect(items.slice(window.skip, window.skip + window.take)).toEqual(page.items);
    expect(window.totalPages).toBe(page.totalPages);
  });

  it("rejects a non-positive page size", () => {
    expect(() => resolvePageWindow(10, 1, 0)).toThrow(RangeError);
  });
});
