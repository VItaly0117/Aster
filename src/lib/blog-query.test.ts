import { describe, expect, it } from "vitest";
import { buildBlogWhere, normalizeListingPage } from "./blog-query";

describe("buildBlogWhere", () => {
  it("always excludes drafts", () => expect(buildBlogWhere("", "")).toEqual({ isPublished: true }));
  it("combines trimmed search and exact category", () => expect(buildBlogWhere("  python ", "IT")).toEqual({
    isPublished: true,
    category: "IT",
    OR: [
      { title: { contains: "python", mode: "insensitive" } },
      { body: { contains: "python", mode: "insensitive" } },
      { category: { contains: "python", mode: "insensitive" } },
    ],
  }));
});

describe("normalizeListingPage", () => {
  it.each([[undefined, 1], ["", 1], ["0", 1], ["2.5", 1], ["abc", 1], ["3", 3]])("normalizes %s", (value, expected) => expect(normalizeListingPage(value)).toBe(expected));
});
