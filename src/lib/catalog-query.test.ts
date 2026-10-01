import { describe, expect, it } from "vitest";
import { parseCatalogParams } from "./catalog-query";

// Тести — специфікація для Епіка 4 "Каталог курсів" (docs/07-task-backlog.md):
// розбір параметрів URL сторінки /catalog у фільтри та сортування для src/lib/catalog.ts.

describe("parseCatalogParams", () => {
  it("returns no filters and the default sort 'newest' for empty params", () => {
    expect(parseCatalogParams({})).toEqual({ filters: {}, sort: "newest" });
  });

  it("parses every supported param", () => {
    const result = parseCatalogParams({
      search: "  python  ",
      category: "Програмування",
      type: "free",
      level: "beginner",
      duration: "5to20",
      rating: "9to10",
      sort: "popular",
    });
    expect(result).toEqual({
      filters: {
        search: "python",
        category: "Програмування",
        type: "free",
        level: "BEGINNER",
        durationBucket: "5to20",
        ratingBucket: "9to10",
      },
      sort: "popular",
    });
  });

  it("parses the discount section flag only for discount=1", () => {
    expect(parseCatalogParams({ discount: "1" }).filters).toEqual({ discounted: true });
    expect(parseCatalogParams({ discount: "yes" }).filters).toEqual({});
  });

  it("drops invalid enum values and falls back to the default sort", () => {
    expect(
      parseCatalogParams({
        type: "cheap",
        level: "expert",
        duration: "forever",
        rating: "5to6",
        sort: "random",
      }),
    ).toEqual({ filters: {}, sort: "newest" });
  });

  it("uses the first value when a param is repeated", () => {
    const result = parseCatalogParams({
      search: ["a", "b"],
      sort: ["price-asc", "rating"],
    });
    expect(result).toEqual({ filters: { search: "a" }, sort: "price-asc" });
  });

  it("omits empty or whitespace-only search and category", () => {
    expect(parseCatalogParams({ search: "   ", category: "" })).toEqual({
      filters: {},
      sort: "newest",
    });
  });

  it("ignores undefined values", () => {
    expect(parseCatalogParams({ search: undefined, sort: undefined })).toEqual({
      filters: {},
      sort: "newest",
    });
  });

  it("accepts every valid sort value", () => {
    for (const sort of ["popular", "rating", "name", "newest", "price-asc", "price-desc"] as const) {
      expect(parseCatalogParams({ sort }).sort).toBe(sort);
    }
  });
});
