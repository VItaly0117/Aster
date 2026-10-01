import { describe, expect, it } from "vitest";
import { mapCourseRow } from "./catalog-data";

const completeRow = {
  id: "course-1",
  title: "Основи TypeScript",
  shortDescription: "Практичний вступ до типізації",
  level: "BEGINNER" as const,
  price: 0,
  durationHours: 12,
  ratingAvg: 9.2,
  createdAt: new Date("2026-09-15T10:30:00.000Z"),
  studentsCount: 240,
  instructor: { fullName: "Олена Коваль" },
  category: { name: "Програмування" },
};

describe("mapCourseRow", () => {
  it("preserves the review count for course cards", () => {
    expect(mapCourseRow({ ...completeRow, ratingCount: 7 }).ratingCount).toBe(7);
  });
  it("maps a Prisma course row to CourseFilterInput", () => {
    expect(mapCourseRow(completeRow)).toEqual({
      id: "course-1",
      title: "Основи TypeScript",
      description: "Практичний вступ до типізації",
      instructorName: "Олена Коваль",
      categoryName: "Програмування",
      level: "BEGINNER",
      price: 0,
      durationHours: 12,
      ratingAvg: 9.2,
      createdAt: "2026-09-15T10:30:00.000Z",
      studentsCount: 240,
    });
  });

  it("keeps the discount price only for a course marked as discounted", () => {
    expect(mapCourseRow({ ...completeRow, price: 1000, isDiscounted: true, discountPrice: 700 }).discountPrice).toBe(700);
    expect(mapCourseRow({ ...completeRow, price: 1000, isDiscounted: false, discountPrice: 700 })).not.toHaveProperty("discountPrice");
  });

  it("uses an empty instructor name when the relation is null", () => {
    expect(mapCourseRow({ ...completeRow, instructor: null }).instructorName).toBe("");
  });

  it("uses an empty category name when the relation is null", () => {
    expect(mapCourseRow({ ...completeRow, category: null }).categoryName).toBe("");
  });

  it("serializes createdAt with Date.toISOString", () => {
    const createdAt = new Date("2025-01-02T03:04:05.678Z");

    expect(mapCourseRow({ ...completeRow, createdAt }).createdAt).toBe(
      createdAt.toISOString(),
    );
  });

  it("does not mutate the source row", () => {
    const row = { ...completeRow };
    const snapshot = { ...row };

    mapCourseRow(row);

    expect(row).toEqual(snapshot);
  });
});
