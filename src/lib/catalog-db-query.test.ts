import { describe, expect, it } from "vitest";
import { buildCatalogQuery } from "./catalog-db-query";

describe("buildCatalogQuery", () => {
  it("combines case-insensitive search across course and relations", () => {
    expect(buildCatalogQuery({ search: "  Python  " }, "newest").where).toEqual({
      isPublished: true,
      OR: [
        { title: { contains: "Python", mode: "insensitive" } },
        { shortDescription: { contains: "Python", mode: "insensitive" } },
        { instructor: { fullName: { contains: "Python", mode: "insensitive" } } },
        { category: { name: { contains: "Python", mode: "insensitive" } } },
      ],
    });
  });

  it("maps all filters to Prisma predicates", () => {
    expect(buildCatalogQuery({ category: "IT", type: "paid", level: "ADVANCED", durationBucket: "5to20", ratingBucket: "8to9" }, "popular")).toEqual({
      where: { isPublished: true, category: { name: { equals: "IT", mode: "insensitive" } }, price: { gt: 0 }, level: "ADVANCED", durationHours: { gte: 5, lte: 20 }, ratingAvg: { gte: 8, lt: 9 } },
      orderBy: [{ studentsCount: "desc" }, { id: "asc" }],
    });
  });

  it("maps free and boundary buckets", () => {
    expect(buildCatalogQuery({ type: "free", durationBucket: "under5", ratingBucket: "9to10" }, "rating").where).toMatchObject({ price: 0, durationHours: { lt: 5 }, ratingAvg: { gte: 9, lte: 10 } });
    expect(buildCatalogQuery({ durationBucket: "over20", ratingBucket: "7to8" }, "name").where).toMatchObject({ durationHours: { gt: 20 }, ratingAvg: { gte: 7, lt: 8 } });
  });

  it("filters the discount section by an active discount (ТЗ, розділ 3)", () => {
    // isDiscounted ⇔ 0 ≤ discountPrice < price гарантує course-validation.ts при збереженні курсу.
    expect(buildCatalogQuery({ discounted: true }, "newest").where).toEqual({
      isPublished: true,
      isDiscounted: true,
      discountPrice: { not: null },
    });
  });

  it.each([
    ["newest", [{ createdAt: "desc" }, { id: "asc" }]],
    ["price-asc", [{ price: "asc" }, { id: "asc" }]],
    ["price-desc", [{ price: "desc" }, { id: "asc" }]],
  ] as const)("maps %s sorting with a stable id tie-breaker", (sort, orderBy) => {
    expect(buildCatalogQuery({}, sort).orderBy).toEqual(orderBy);
  });
});
