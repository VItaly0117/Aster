import { describe, expect, it } from "vitest";
import { blogSlug, blogIdFromSlug, selectBlogPosts } from "./blog-public";

describe("blog URLs", () => {
  it("uses transliteration and the unique row id", () => {
    expect(blogSlug({ id: "abc123", title: "Нова стаття" })).toBe("nova-stattia--abc123");
    expect(blogSlug({ id: "xyz", title: "Нова стаття" })).not.toBe(blogSlug({ id: "abc123", title: "Нова стаття" }));
  });
  it("supports an empty transliteration and recovers the id", () => {
    expect(blogSlug({ id: "demo-post", title: "🔥" })).toBe("stattia--demo-post");
    expect(blogIdFromSlug("stattia--demo-post")).toBe("demo-post");
  });
  it("rejects malformed routes", () => {
    for (const value of ["", "title", "title--", "--id", "title--../id"]) expect(blogIdFromSlug(value)).toBeNull();
  });
});
describe("public blog selection", () => {
  const posts = [
    { id: "1", title: "Python", body: "Навчання", category: "IT", isPublished: true },
    { id: "2", title: "Python draft", body: "Чернетка", category: "IT", isPublished: false },
    { id: "3", title: "Освіта", body: "Python", category: "Освіта", isPublished: true },
  ];
  it("never returns drafts, even without filters", () => expect(selectBlogPosts(posts, "", "").map(p => p.id)).toEqual(["1", "3"]));
  it("combines search with an exact category and keeps the original records", () => expect(selectBlogPosts(posts, " python ", "IT")).toEqual([posts[0]]));
  it("returns an empty result for an unknown category", () => expect(selectBlogPosts(posts, "", "Unknown")).toEqual([]));
});
