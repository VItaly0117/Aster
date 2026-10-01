import { describe, expect, it } from "vitest";
import { moveInOrder, orderedIds, toOrderUpdates } from "./content-order";

// Тести — специфікація зміни порядку модулів і уроків кнопками «вгору/вниз» (Епік 14).

describe("orderedIds", () => {
  it("sorts by orderIndex, breaking ties by id", () => {
    expect(
      orderedIds([
        { id: "c", orderIndex: 1 },
        { id: "b", orderIndex: 0 },
        { id: "a", orderIndex: 1 },
      ]),
    ).toEqual(["b", "a", "c"]);
  });

  it("repairs gaps and duplicates coming from old data", () => {
    const ids = orderedIds([
      { id: "x", orderIndex: 10 },
      { id: "y", orderIndex: 10 },
      { id: "z", orderIndex: -3 },
    ]);
    expect(toOrderUpdates(ids)).toEqual([
      { id: "z", orderIndex: 0 },
      { id: "x", orderIndex: 1 },
      { id: "y", orderIndex: 2 },
    ]);
  });
});

describe("moveInOrder", () => {
  const ids = ["m1", "m2", "m3"];

  it("moves an item up", () => {
    expect(moveInOrder(ids, "m2", "up")).toEqual(["m2", "m1", "m3"]);
  });

  it("moves an item down", () => {
    expect(moveInOrder(ids, "m2", "down")).toEqual(["m1", "m3", "m2"]);
  });

  it("returns null when the first item is moved up or the last moved down", () => {
    expect(moveInOrder(ids, "m1", "up")).toBeNull();
    expect(moveInOrder(ids, "m3", "down")).toBeNull();
  });

  it("returns null for an unknown id (e.g. a lesson from another module)", () => {
    expect(moveInOrder(ids, "other", "up")).toBeNull();
  });

  it("does not mutate the input", () => {
    const input = ["a", "b"];
    moveInOrder(input, "b", "up");
    expect(input).toEqual(["a", "b"]);
  });
});

describe("toOrderUpdates", () => {
  it("assigns contiguous indexes 0..n-1 without holes or duplicates", () => {
    const updates = toOrderUpdates(["a", "b", "c", "d"]);
    expect(updates.map((u) => u.orderIndex)).toEqual([0, 1, 2, 3]);
    expect(new Set(updates.map((u) => u.id)).size).toBe(4);
  });

  it("returns an empty list for no items", () => {
    expect(toOrderUpdates([])).toEqual([]);
  });

  it("keeps a full order after repeated moves", () => {
    let ids = ["a", "b", "c", "d", "e"];
    for (const [id, dir] of [["e", "up"], ["e", "up"], ["a", "down"], ["c", "down"]] as const) {
      ids = moveInOrder(ids, id, dir) ?? ids;
    }
    expect([...ids].sort()).toEqual(["a", "b", "c", "d", "e"]);
    expect(toOrderUpdates(ids).map((u) => u.orderIndex)).toEqual([0, 1, 2, 3, 4]);
  });
});
