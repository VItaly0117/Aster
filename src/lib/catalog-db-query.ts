import type { Prisma } from "@prisma/client";
import type { CourseFilters, CourseSort } from "./catalog";

export function buildCatalogQuery(
  filters: CourseFilters,
  sort: CourseSort,
): {
  where: Prisma.CourseWhereInput;
  orderBy: Prisma.CourseOrderByWithRelationInput[];
} {
  const where: Prisma.CourseWhereInput = { isPublished: true };
  const search = filters.search?.trim();

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { shortDescription: { contains: search, mode: "insensitive" } },
      { instructor: { fullName: { contains: search, mode: "insensitive" } } },
      { category: { name: { contains: search, mode: "insensitive" } } },
    ];
  }
  if (filters.category) {
    where.category = { name: { equals: filters.category, mode: "insensitive" } };
  }
  if (filters.type === "free") where.price = 0;
  if (filters.type === "paid") where.price = { gt: 0 };
  if (filters.level) where.level = filters.level;
  if (filters.durationBucket === "under5") where.durationHours = { lt: 5 };
  if (filters.durationBucket === "5to20") where.durationHours = { gte: 5, lte: 20 };
  if (filters.durationBucket === "over20") where.durationHours = { gt: 20 };
  if (filters.ratingBucket === "9to10") where.ratingAvg = { gte: 9, lte: 10 };
  if (filters.ratingBucket === "8to9") where.ratingAvg = { gte: 8, lt: 9 };
  if (filters.ratingBucket === "7to8") where.ratingAvg = { gte: 7, lt: 8 };
  if (filters.discounted) {
    where.isDiscounted = true;
    where.discountPrice = { not: null };
  }

  const primary: Prisma.CourseOrderByWithRelationInput =
    sort === "popular" ? { studentsCount: "desc" }
      : sort === "rating" ? { ratingAvg: "desc" }
        : sort === "name" ? { title: "asc" }
          : sort === "price-asc" ? { price: "asc" }
            : sort === "price-desc" ? { price: "desc" }
              : { createdAt: "desc" };

  return { where, orderBy: [primary, { id: "asc" }] };
}
