import { describe, expect, it } from "vitest";
import { makeExcerpt, searchBlogPosts, type BlogPostSummary } from "./blog";

// Тести — специфікація для Епіка 17 "Блог" (docs/07-task-backlog.md, опційно).
// Пошук — частковий збіг (те саме правило, що й для пошуку курсів у ТЗ розділ 5).

const posts: BlogPostSummary[] = [
  { id: "1", title: "Як почати навчання", body: "Кілька порад для новачків.", category: "Поради" },
  { id: "2", title: "Огляд курсу Python", body: "Детальний розбір програми курсу.", category: "IT" },
  { id: "3", title: "Історія платформи", body: "Про наш шлях.", category: null },
];

describe("searchBlogPosts", () => {
  it("matches by title, case-insensitively", () => {
    expect(searchBlogPosts(posts, "python")).toEqual([posts[1]]);
  });

  it("matches by body substring", () => {
    expect(searchBlogPosts(posts, "новачків")).toEqual([posts[0]]);
  });

  it("matches by category substring", () => {
    expect(searchBlogPosts(posts, "IT")).toEqual([posts[1]]);
  });

  it("returns all posts, in original order, for an empty or whitespace query", () => {
    expect(searchBlogPosts(posts, "")).toEqual(posts);
    expect(searchBlogPosts(posts, "   ")).toEqual(posts);
  });

  it("returns an empty array when nothing matches", () => {
    expect(searchBlogPosts(posts, "нічого-такого")).toEqual([]);
  });

  it("does not throw on a post with a null category", () => {
    expect(searchBlogPosts(posts, "шлях")).toEqual([posts[2]]);
  });

  it("does not mutate the input array", () => {
    const copy = [...posts];
    searchBlogPosts(posts, "python");
    expect(posts).toEqual(copy);
  });
});

describe("makeExcerpt", () => {
  it("returns the body unchanged when it fits within maxLength", () => {
    expect(makeExcerpt("Коротко", 100)).toBe("Коротко");
  });

  it("returns the body unchanged when its length exactly equals maxLength", () => {
    expect(makeExcerpt("Точно", 5)).toBe("Точно");
  });

  it("cuts at the last whitespace boundary and appends an ellipsis", () => {
    expect(makeExcerpt("Один два три чотири пять", 10)).toBe("Один два…");
  });

  it("hard-cuts a single word with no whitespace, appending an ellipsis", () => {
    expect(makeExcerpt("Суперкаліфраджилістикекспіалідоціус", 10)).toBe("Суперкаліф…");
  });

  it("returns an empty string for a non-positive maxLength", () => {
    expect(makeExcerpt("Будь-який текст", 0)).toBe("");
    expect(makeExcerpt("Будь-який текст", -5)).toBe("");
  });

  it("returns an empty string for an empty body", () => {
    expect(makeExcerpt("", 10)).toBe("");
  });
});
