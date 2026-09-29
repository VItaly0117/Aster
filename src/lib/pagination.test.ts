import { describe, expect, it } from "vitest";
import { paginate } from "./pagination";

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
