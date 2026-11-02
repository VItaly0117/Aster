import { describe, expect, it } from "vitest";
import { formatCount, pluralize } from "./plural";

const REVIEW: [string, string] = ["review", "reviews"];

describe("pluralize (English)", () => {
  it("one uses the singular", () => {
    expect(pluralize(1, REVIEW)).toBe("review");
  });

  it.each([0, 2, 5, 11, 21, 100, 101, -1, 1.5])("%s uses the plural", (n) => {
    expect(pluralize(n, REVIEW)).toBe("reviews");
  });

  it("NaN and Infinity use the plural", () => {
    expect(pluralize(Number.NaN, REVIEW)).toBe("reviews");
    expect(pluralize(Number.POSITIVE_INFINITY, REVIEW)).toBe("reviews");
  });
});

describe("formatCount", () => {
  it("joins the number and the matching form", () => {
    expect(formatCount(1, REVIEW)).toBe("1 review");
    expect(formatCount(0, REVIEW)).toBe("0 reviews");
    expect(formatCount(23, REVIEW)).toBe("23 reviews");
  });

  it("does not insert thousands separators", () => {
    expect(formatCount(1234, REVIEW)).toBe("1234 reviews");
  });
});
