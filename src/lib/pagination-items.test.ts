import { describe, expect, it } from "vitest";
import { getPageItems } from "./pagination-items";

const E = "ellipsis" as const;

describe("getPageItems", () => {
  it("порожні та некоректні вхідні дані дають порожній список", () => {
    expect(getPageItems(1, 0)).toEqual([]);
    expect(getPageItems(1, -3)).toEqual([]);
    expect(getPageItems(1, Number.NaN)).toEqual([]);
  });

  it("одна сторінка", () => {
    expect(getPageItems(1, 1)).toEqual([1]);
  });

  it("до 7 сторінок (siblings=1) показуються всі", () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("початок великого списку: спільний хвіст і одне прочерк-місце праворуч", () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, E, 10]);
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, E, 10]);
    expect(getPageItems(1, 8)).toEqual([1, 2, 3, 4, 5, E, 8]);
  });

  it("середина: прочерки з обох боків, поточна з сусідами", () => {
    expect(getPageItems(5, 10)).toEqual([1, E, 4, 5, 6, E, 10]);
    expect(getPageItems(6, 20)).toEqual([1, E, 5, 6, 7, E, 20]);
  });

  it("кінець великого списку", () => {
    expect(getPageItems(7, 10)).toEqual([1, E, 6, 7, 8, 9, 10]);
    expect(getPageItems(10, 10)).toEqual([1, E, 6, 7, 8, 9, 10]);
  });

  it("кількість елементів стала (7), щоб пагінація не «стрибала»", () => {
    for (let current = 1; current <= 20; current++) {
      expect(getPageItems(current, 20)).toHaveLength(7);
    }
  });

  it("перша й остання сторінки є завжди; номери зростають без повторів", () => {
    for (let current = 1; current <= 20; current++) {
      const items = getPageItems(current, 20);
      expect(items[0]).toBe(1);
      expect(items[items.length - 1]).toBe(20);
      const numbers = items.filter((x): x is number => typeof x === "number");
      expect([...numbers].sort((a, b) => a - b)).toEqual(numbers);
      expect(new Set(numbers).size).toBe(numbers.length);
      expect(numbers).toContain(current);
    }
  });

  it("поточна поза межами притискається до діапазону; дробова обрізається", () => {
    expect(getPageItems(0, 10)).toEqual(getPageItems(1, 10));
    expect(getPageItems(99, 10)).toEqual(getPageItems(10, 10));
    expect(getPageItems(5.9, 10)).toEqual(getPageItems(5, 10));
  });

  it("siblings=2 розширює вікно (9 елементів)", () => {
    expect(getPageItems(1, 20, 2)).toEqual([1, 2, 3, 4, 5, 6, 7, E, 20]);
    expect(getPageItems(10, 20, 2)).toEqual([1, E, 8, 9, 10, 11, 12, E, 20]);
    expect(getPageItems(20, 20, 2)).toEqual([1, E, 14, 15, 16, 17, 18, 19, 20]);
  });
});
