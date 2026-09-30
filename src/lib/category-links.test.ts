import { describe, expect, it } from "vitest";
import { categoryCatalogHref } from "./category-links";

describe("categoryCatalogHref", () => {
  it("encodes the exact category name as a single catalog filter", () => {
    const url = new URL(categoryCatalogHref("ШІ & Data + Science"), "http://localhost");
    expect(url.pathname).toBe("/catalog");
    expect([...url.searchParams.entries()]).toEqual([["category", "ШІ & Data + Science"]]);
  });
  it("preserves case and whitespace in stored category names", () => {
    expect(new URL(categoryCatalogHref(" IT "), "http://localhost").searchParams.get("category")).toBe(" IT ");
  });
});
