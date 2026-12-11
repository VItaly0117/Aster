import { describe, expect, it } from "vitest";
import { firstOccurrences } from "./first-occurrences";

describe("firstOccurrences", () => {
  it("keeps only the first list a repeated id appears in", () => {
    const keys = firstOccurrences([
      ["popular", [{ id: "a" }, { id: "b" }]],
      ["new", [{ id: "b" }, { id: "c" }]],
      ["free", [{ id: "a" }]],
    ]);
    expect([...keys]).toEqual(["popular:a", "popular:b", "new:c"]);
  });

  it("returns an empty set for empty lists", () => {
    expect(firstOccurrences([["x", []]]).size).toBe(0);
  });
});
