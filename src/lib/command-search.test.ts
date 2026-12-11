import { describe, expect, it } from "vitest";
import { MAX_COURSE_RESULTS, searchCommands, type IndexedCourse } from "./command-search";

const course = (id: string, title: string, categoryName: string | null = null): IndexedCourse => ({
  id,
  title,
  shortDescription: "",
  categoryName,
  instructorName: "Ann Lee",
});

const COURSES = [course("py", "Python for Beginners", "Programming"), course("ux", "UX Design Basics", "Design")];

describe("searchCommands", () => {
  it("without a query lists pages first, then courses", () => {
    const items = searchCommands("", COURSES, false);
    expect(items[0]).toMatchObject({ kind: "page", href: "/catalog" });
    expect(items.at(-1)).toMatchObject({ kind: "course", href: "/courses/ux" });
  });

  it("hides signed-in pages from guests", () => {
    const guest = searchCommands("", [], false).map((item) => item.href);
    const member = searchCommands("", [], true).map((item) => item.href);
    expect(guest).not.toContain("/dashboard");
    expect(member).toContain("/dashboard");
  });

  it("ranks matching courses before matching pages", () => {
    const items = searchCommands("python", COURSES, true);
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({
      kind: "course",
      href: "/courses/py",
      title: "Python for Beginners",
      subtitle: "Programming · Ann Lee",
    });
  });

  it("finds pages by keywords, case-insensitively", () => {
    expect(searchCommands("FAQ", COURSES, false).map((item) => item.href)).toEqual(["/help"]);
  });

  it("caps the number of courses", () => {
    const many = Array.from({ length: 10 }, (_, i) => course(`c${i}`, `Course ${i}`));
    expect(searchCommands("course", many, false).filter((item) => item.kind === "course")).toHaveLength(MAX_COURSE_RESULTS);
  });

  it("returns nothing for an unknown query", () => {
    expect(searchCommands("zzzz", COURSES, true)).toEqual([]);
  });
});
