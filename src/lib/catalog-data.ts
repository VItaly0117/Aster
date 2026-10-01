import type { CourseFilterInput } from "./catalog";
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
};

type CatalogUnavailable = {
  status: "unavailable";
};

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

export async function loadCatalogData(): Promise<CatalogSuccess | CatalogUnavailable> {
  try {
    const [courseRows, categoryRows] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true },
        select: {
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
        },
      }),
      prisma.category.findMany({
        select: { name: true },
      }),
    ]);

    const courses = courseRows.map(mapCourseRow);
    const categories = categoryRows.map((row) => row.name);

    return { status: "success", courses, categories };
  } catch {
    return { status: "unavailable" };
  }
}
