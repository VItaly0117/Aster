import { describe, expect, it } from "vitest";
import { validateBlogPost } from "../src/lib/blog-validation";
import { getYouTubeEmbedUrl } from "../src/lib/video";
import { CATEGORY_NAMES, seedBlogPosts, seedCourses, seedInstructors } from "./seed-data";

// Тести — специфікація демо-даних для сидингу (docs/07-task-backlog.md, Епік 0).
// Мета: на демонстрації/захисті каталог, курси, тести й блог не виглядають порожніми,
// а самі дані ніколи не ламають правила застосунку.

const TZ_CATEGORIES = [
  "IT",
  "Programming",
  "Artificial Intelligence",
  "Data Science",
  "Business",
  "Management",
  "Marketing",
  "English Language",
  "Personal Development",
  "Education",
  "Professional Development",
];

const allModules = seedCourses.flatMap((course) => course.modules);
const allQuestions = allModules.flatMap((courseModule) => courseModule.test?.questions ?? []);

describe("categories and instructors", () => {
  it("uses exactly the category list from the ТЗ, in order", () => {
    expect(CATEGORY_NAMES).toEqual(TZ_CATEGORIES);
  });

  it("has at least 3 instructors with unique ids and non-empty names and bios", () => {
    expect(seedInstructors.length).toBeGreaterThanOrEqual(3);
    expect(new Set(seedInstructors.map((i) => i.id)).size).toBe(seedInstructors.length);
    for (const instructor of seedInstructors) {
      expect(instructor.fullName.trim().length).toBeGreaterThan(0);
      expect(instructor.bio.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("courses", () => {
  it("has at least 10 courses with unique ids and unique titles", () => {
    expect(seedCourses.length).toBeGreaterThanOrEqual(10);
    expect(new Set(seedCourses.map((c) => c.id)).size).toBe(seedCourses.length);
    expect(new Set(seedCourses.map((c) => c.title)).size).toBe(seedCourses.length);
  });

  it("keeps the existing demo course id, free, published and beginner level", () => {
    const demo = seedCourses.find((c) => c.id === "demo-course-python");
    expect(demo).toBeDefined();
    expect(demo?.price).toBe(0);
    expect(demo?.isPublished).toBe(true);
    expect(demo?.level).toBe("BEGINNER");
  });

  it("references only existing instructors and known categories", () => {
    const instructorIds = new Set(seedInstructors.map((i) => i.id));
    for (const course of seedCourses) {
      expect(instructorIds.has(course.instructorId), `${course.id} instructor`).toBe(true);
      expect(CATEGORY_NAMES.includes(course.categoryName), `${course.id} category`).toBe(true);
    }
  });

  it("mixes free and paid courses, all three levels, and at least one hidden course", () => {
    expect(seedCourses.filter((c) => c.price === 0).length).toBeGreaterThanOrEqual(4);
    expect(seedCourses.filter((c) => c.price > 0).length).toBeGreaterThanOrEqual(4);
    expect(new Set(seedCourses.map((c) => c.level))).toEqual(new Set(["BEGINNER", "INTERMEDIATE", "ADVANCED"]));
    expect(seedCourses.filter((c) => !c.isPublished).length).toBeGreaterThanOrEqual(1);
    expect(seedCourses.filter((c) => c.isPublished).length).toBeGreaterThanOrEqual(8);
  });

  it("spreads published courses across at least 6 categories", () => {
    const used = new Set(seedCourses.filter((c) => c.isPublished).map((c) => c.categoryName));
    expect(used.size).toBeGreaterThanOrEqual(6);
  });

  it("has at least one sensible discount: 0 < discountPrice < price", () => {
    const discounted = seedCourses.filter((c) => c.discountPrice !== undefined);
    expect(discounted.length).toBeGreaterThanOrEqual(1);
    for (const course of discounted) {
      expect(course.discountPrice as number).toBeGreaterThan(0);
      expect(course.discountPrice as number).toBeLessThan(course.price);
    }
  });

  it("has complete descriptions, outcomes and a positive duration on every course", () => {
    for (const course of seedCourses) {
      expect(course.shortDescription.trim().length, `${course.id} short`).toBeGreaterThan(10);
      expect(course.fullDescription.trim().length, `${course.id} full`).toBeGreaterThan(40);
      expect(course.durationHours, `${course.id} duration`).toBeGreaterThan(0);
      expect(course.learningOutcomes.length, `${course.id} outcomes`).toBeGreaterThanOrEqual(3);
      expect(course.learningOutcomes.every((o) => o.trim().length > 0)).toBe(true);
    }
  });
});

describe("modules and lessons", () => {
  it("gives every course at least 2 modules and every module at least 3 lessons", () => {
    for (const course of seedCourses) {
      expect(course.modules.length, `${course.id} modules`).toBeGreaterThanOrEqual(2);
      for (const courseModule of course.modules) {
        expect(courseModule.lessons.length, `${course.id}/${courseModule.title} lessons`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("uses unique lesson titles inside a course", () => {
    for (const course of seedCourses) {
      const titles = course.modules.flatMap((m) => m.lessons.map((l) => l.title));
      expect(new Set(titles).size, `${course.id} lesson titles`).toBe(titles.length);
    }
  });

  it("only uses YouTube links accepted by getYouTubeEmbedUrl for VIDEO lessons", () => {
    const videoLessons = allModules.flatMap((m) => m.lessons).filter((l) => l.contentType === "VIDEO");
    expect(videoLessons.length).toBeGreaterThanOrEqual(5);
    for (const lesson of videoLessons) {
      expect(getYouTubeEmbedUrl(lesson.content), lesson.content).not.toBeNull();
    }
  });

  it("has real text for TEXT lessons and covers every content type", () => {
    const lessons = allModules.flatMap((m) => m.lessons);
    for (const lesson of lessons.filter((l) => l.contentType === "TEXT")) {
      expect(lesson.content.trim().length).toBeGreaterThanOrEqual(20);
    }
    expect(new Set(lessons.map((l) => l.contentType))).toEqual(new Set(["VIDEO", "TEXT", "PRESENTATION"]));
  });
});

describe("tests (quizzes)", () => {
  it("attaches a test to modules of at least 6 courses, each with 3+ questions", () => {
    const coursesWithTests = seedCourses.filter((c) => c.modules.some((m) => m.test));
    expect(coursesWithTests.length).toBeGreaterThanOrEqual(6);
    for (const courseModule of allModules.filter((m) => m.test)) {
      expect(courseModule.test?.title.trim().length).toBeGreaterThan(0);
      expect(courseModule.test?.questions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every question 3 to 5 distinct answers", () => {
    expect(allQuestions.length).toBeGreaterThanOrEqual(18);
    for (const question of allQuestions) {
      expect(question.text.trim().length).toBeGreaterThan(0);
      expect(question.answers.length).toBeGreaterThanOrEqual(3);
      expect(question.answers.length).toBeLessThanOrEqual(5);
      expect(new Set(question.answers.map((a) => a.text)).size).toBe(question.answers.length);
    }
  });

  it("has exactly one correct answer for single-choice questions", () => {
    for (const question of allQuestions.filter((q) => !q.allowMultiple)) {
      expect(question.answers.filter((a) => a.isCorrect).length, question.text).toBe(1);
    }
  });

  it("has 2+ correct and 1+ incorrect answers for multiple-choice questions, and at least 3 of them", () => {
    const multi = allQuestions.filter((q) => q.allowMultiple);
    expect(multi.length).toBeGreaterThanOrEqual(3);
    for (const question of multi) {
      const correct = question.answers.filter((a) => a.isCorrect).length;
      expect(correct, question.text).toBeGreaterThanOrEqual(2);
      expect(correct, question.text).toBeLessThan(question.answers.length);
    }
  });
});

describe("blog posts", () => {
  it("has at least 4 posts with unique titles, 3+ published and 1+ draft", () => {
    expect(seedBlogPosts.length).toBeGreaterThanOrEqual(4);
    expect(new Set(seedBlogPosts.map((p) => p.title)).size).toBe(seedBlogPosts.length);
    expect(seedBlogPosts.filter((p) => p.isPublished).length).toBeGreaterThanOrEqual(3);
    expect(seedBlogPosts.filter((p) => !p.isPublished).length).toBeGreaterThanOrEqual(1);
  });

  it("passes the same validation the admin form uses and has a substantial body", () => {
    for (const post of seedBlogPosts) {
      expect(validateBlogPost({ title: post.title, body: post.body, category: post.category }).ok, post.title).toBe(true);
      expect(post.body.trim().length).toBeGreaterThanOrEqual(100);
    }
  });
});
