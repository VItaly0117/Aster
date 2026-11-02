import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { sortCategoryNames } from "./categories";

// Дані для головної сторінки. Кожна функція має запасне значення, тож збірка й сторінка працюють без БД.

export interface HomeCourse {
  id: string;
  title: string;
  imageUrl: string | null;
  categoryName: string;
  instructorName: string;
  durationHours: number;
  price: number;
  discountPrice: number | null;
  /** Середній рейтинг за шкалою 0..10 (у БД), на сторінці показується як 0..5. */
  ratingAvg: number;
  ratingCount: number;
}

export interface HomeStats {
  learners: number;
  courses: number;
  certificates: number;
  /** Середній рейтинг за шкалою 0..5 або null, якщо відгуків ще немає. */
  averageRating: number | null;
}

export interface HomeReview {
  id: string;
  /** Оцінка 0..5 (у БД 1..10). */
  stars: number;
  text: string;
  authorName: string;
  courseTitle: string;
}

const courseSelect = {
  id: true,
  title: true,
  imageUrl: true,
  durationHours: true,
  price: true,
  isDiscounted: true,
  discountPrice: true,
  ratingAvg: true,
  ratingCount: true,
  category: { select: { name: true } },
  instructor: { select: { fullName: true } },
} as const;

type HomeCourseKind = "popular" | "new" | "free";

const courseQueries: Record<
  HomeCourseKind,
  { where: Prisma.CourseWhereInput; orderBy: Prisma.CourseOrderByWithRelationInput }
> = {
  popular: { where: { isPublished: true }, orderBy: { studentsCount: "desc" } },
  new: { where: { isPublished: true }, orderBy: { createdAt: "desc" } },
  free: { where: { isPublished: true, price: 0 }, orderBy: { createdAt: "desc" } },
};

export async function getHomeCourses(kind: HomeCourseKind, take: number): Promise<HomeCourse[]> {
  try {
    const rows = await prisma.course.findMany({ ...courseQueries[kind], take, select: courseSelect });
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      imageUrl: row.imageUrl,
      categoryName: row.category?.name ?? "",
      instructorName: row.instructor?.fullName ?? "",
      durationHours: row.durationHours,
      price: row.price,
      discountPrice: row.isDiscounted ? row.discountPrice : null,
      ratingAvg: row.ratingAvg,
      ratingCount: row.ratingCount,
    }));
  } catch {
    return [];
  }
}

export async function getHomeCategories(): Promise<string[]> {
  try {
    const categories = await prisma.category.findMany({ select: { name: true } });
    return sortCategoryNames(categories.map(({ name }) => name));
  } catch {
    return [];
  }
}

export async function getHomeStats(): Promise<HomeStats | null> {
  try {
    const [learners, courses, certificates, reviews] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.course.count({ where: { isPublished: true } }),
      prisma.certificate.count(),
      prisma.review.aggregate({ _avg: { rating: true }, _count: true }),
    ]);
    const average = reviews._count > 0 && reviews._avg.rating != null ? reviews._avg.rating / 2 : null;
    return { learners, courses, certificates, averageRating: average };
  } catch {
    return null;
  }
}

/** Найкращі відгуки з текстом: показуються як «історії студентів». Прізвище скорочується до ініціалу. */
export async function getFeaturedReviews(take: number): Promise<HomeReview[]> {
  try {
    const rows = await prisma.review.findMany({
      where: { AND: [{ text: { not: null } }, { text: { not: "" } }], rating: { gte: 8 } },
      orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
      take,
      select: {
        id: true,
        rating: true,
        text: true,
        user: { select: { firstName: true, lastName: true } },
        course: { select: { title: true } },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      stars: Math.round(row.rating / 2),
      text: row.text ?? "",
      authorName: `${row.user.firstName} ${row.user.lastName.slice(0, 1)}.`.trim(),
      courseTitle: row.course.title,
    }));
  } catch {
    return [];
  }
}
