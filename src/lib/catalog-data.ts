import type { CourseFilterInput, CourseFilters, CourseSort } from "./catalog";
import { buildCatalogQuery } from "./catalog-db-query";
import { prisma } from "./prisma";

export interface CatalogCourseRow {
  id: string;
  title: string;
  shortDescription: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  price: number;
  isDiscounted?: boolean;
  discountPrice?: number | null;
  durationHours: number;
  ratingAvg: number;
  ratingCount?: number;
  createdAt: Date;
  studentsCount: number;
  instructor: { fullName: string } | null;
  category: { name: string } | null;
}

type CatalogSuccess = {
  status: "success";
  courses: CourseFilterInput[];
  categories: string[];
  page: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

type CatalogUnavailable = { status: "unavailable" };

export function mapCourseRow(row: CatalogCourseRow): CourseFilterInput {
  return {
    id: row.id,
    title: row.title,
    description: row.shortDescription,
    instructorName: row.instructor?.fullName ?? "",
    categoryName: row.category?.name ?? "",
    level: row.level,
    price: row.price,
    ...(row.isDiscounted && row.discountPrice != null ? { discountPrice: row.discountPrice } : {}),
    durationHours: row.durationHours,
    ratingAvg: row.ratingAvg,
    ...(row.ratingCount !== undefined ? { ratingCount: row.ratingCount } : {}),
    createdAt: row.createdAt.toISOString(),
    studentsCount: row.studentsCount,
  };
}

const courseSelect = {
  id: true,
  title: true,
  shortDescription: true,
  level: true,
  price: true,
  isDiscounted: true,
  discountPrice: true,
  durationHours: true,
  ratingAvg: true,
  ratingCount: true,
  createdAt: true,
  studentsCount: true,
  instructor: { select: { fullName: true } },
  category: { select: { name: true } },
} as const;

export async function loadCatalogData(
  filters: CourseFilters,
  sort: CourseSort,
  requestedPage: number,
  pageSize: number,
): Promise<CatalogSuccess | CatalogUnavailable> {
  try {
    const { where, orderBy } = buildCatalogQuery(filters, sort);
    const [totalItems, categoryRows] = await Promise.all([
      prisma.course.count({ where }),
      prisma.category.findMany({ select: { name: true } }),
    ]);
    const totalPages = Math.ceil(totalItems / pageSize);
    const page = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
    const courseRows = await prisma.course.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: courseSelect,
    });

    return {
      status: "success",
      courses: courseRows.map(mapCourseRow),
      categories: categoryRows.map(row => row.name),
      page,
      totalItems,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  } catch {
    return { status: "unavailable" };
  }
}
