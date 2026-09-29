import { describe, expect, it } from "vitest";
import { reorderItems } from "./reorder";

// Тести — специфікація для Епіка 14 "Адмін-панель: курси/модулі/уроки/тести"
// (docs/07-task-backlog.md) — "змінювати порядок модулів" / уроків.

describe("reorderItems", () => {
  it("moves an item from the start to the end", () => {
    expect(reorderItems(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
  });

  it("moves an item from the end to the start", () => {
    expect(reorderItems(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
  });

  it("moves an item one position forward", () => {
    expect(reorderItems(["a", "b", "c", "d"], 1, 2)).toEqual(["a", "c", "b", "d"]);
  });

  it("moves an item one position backward", () => {
    expect(reorderItems(["a", "b", "c", "d"], 2, 1)).toEqual(["a", "c", "b", "d"]);
  });

  it("returns a new array unchanged in content when fromIndex equals toIndex", () => {
    const input = ["a", "b", "c"];
    const result = reorderItems(input, 1, 1);
    expect(result).toEqual(["a", "b", "c"]);
    expect(result).not.toBe(input);
  });

  it("does not mutate the input array", () => {
    const input = ["a", "b", "c"];
    const copy = [...input];
    reorderItems(input, 0, 2);
    expect(input).toEqual(copy);
  });

  it("works with objects, preserving reference equality of the moved item", () => {
    const a = { id: "a" };
    const b = { id: "b" };
    const c = { id: "c" };
    const result = reorderItems([a, b, c], 0, 1);
    expect(result).toEqual([b, a, c]);
    expect(result[1]).toBe(a);
  });

  it("throws a RangeError for a fromIndex out of bounds", () => {
    expect(() => reorderItems(["a", "b"], 5, 0)).toThrow(RangeError);
    expect(() => reorderItems(["a", "b"], -1, 0)).toThrow(RangeError);
  });

  it("throws a RangeError for a toIndex out of bounds", () => {
    expect(() => reorderItems(["a", "b"], 0, 5)).toThrow(RangeError);
    expect(() => reorderItems(["a", "b"], 0, -1)).toThrow(RangeError);
  });
});
