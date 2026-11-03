import { Prisma } from "@prisma/client";
import { toCourseWhereInput, type CourseListFilters } from "./admin-course-list";
import { isDuplicateCategoryName, uniqueSlug } from "./category-admin";
import { canDeleteCourse, canDeleteReference, canPublishCourse, type RuleResult } from "./course-rules";
import type { CourseFormData } from "./course-validation";
import type { InstructorFormData } from "./instructor-validation";
import { resolvePageWindow, type PageWindow } from "./pagination";
import { prisma } from "./prisma";

// Доступ до БД для курсів і довідників адмінки (Епік 14 + Епік 3). Рішення — у чистих
// src/lib/course-rules.ts, course-validation.ts, category-admin.ts. Перевірка правила й запис
// виконуються в одній транзакції, щоб стан між ними не змінився.

export const ADMIN_COURSES_PAGE_SIZE = 20;

export interface AdminCourseRow {
  id: string;
  title: string;
  isPublished: boolean;
  price: number;
  discountPrice: number | null;
  isDiscounted: boolean;
  categoryName: string | null;
  instructorName: string | null;
  enrollmentCount: number;
}

export async function loadAdminCourses(
  filters: CourseListFilters,
  page: number,
): Promise<{ loaded: boolean; courses: AdminCourseRow[]; window: PageWindow }> {
  const where = toCourseWhereInput(filters) satisfies Prisma.CourseWhereInput;
  try {
    const total = await prisma.course.count({ where });
    const window = resolvePageWindow(total, page, ADMIN_COURSES_PAGE_SIZE);
    const courses = await prisma.course.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: window.skip,
      take: window.take,
      select: {
        id: true,
        title: true,
        isPublished: true,
        price: true,
        discountPrice: true,
        isDiscounted: true,
        category: { select: { name: true } },
        instructor: { select: { fullName: true } },
        _count: { select: { enrollments: true } },
      },
    });
    return {
      loaded: true,
      window,
      courses: courses.map((course) => ({
        id: course.id,
        title: course.title,
        isPublished: course.isPublished,
        price: course.price,
        discountPrice: course.discountPrice,
        isDiscounted: course.isDiscounted,
        categoryName: course.category?.name ?? null,
        instructorName: course.instructor?.fullName ?? null,
        enrollmentCount: course._count.enrollments,
      })),
    };
  } catch (error) {
    console.error("[admin/courses] Failed to load courses:", error);
    return { loaded: false, courses: [], window: resolvePageWindow(0, 1, ADMIN_COURSES_PAGE_SIZE) };
  }
}

export async function loadCourseFormOptions() {
  const [categories, instructors] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.instructor.findMany({ orderBy: { fullName: "asc" }, select: { id: true, fullName: true } }),
  ]);
  return { categories, instructors };
}

export async function loadCourseForEdit(courseId: string) {
  return prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      title: true,
      shortDescription: true,
      fullDescription: true,
      categoryId: true,
      instructorId: true,
      level: true,
      durationHours: true,
      price: true,
      discountPrice: true,
      learningOutcomes: true,
      imageUrl: true,
      isPublished: true,
      _count: { select: { enrollments: true, modules: true } },
    },
  });
}

/**
 * categoryId/instructorId приходять із форми — перевіряємо, що такі записи існують, а не
 * покладаємося на помилку зовнішнього ключа.
 */
async function checkReferences(
  tx: Prisma.TransactionClient,
  data: CourseFormData,
): Promise<Record<string, string> | null> {
  const [category, instructor] = await Promise.all([
    data.categoryId ? tx.category.findUnique({ where: { id: data.categoryId }, select: { id: true } }) : null,
    data.instructorId ? tx.instructor.findUnique({ where: { id: data.instructorId }, select: { id: true } }) : null,
  ]);
  const errors: Record<string, string> = {};
  if (data.categoryId && !category) {
    errors.categoryId = "This category does not exist. Refresh the page.";
  }
  if (data.instructorId && !instructor) {
    errors.instructorId = "This instructor does not exist. Refresh the page.";
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

export type CourseSaveResult =
  | { ok: true; courseId: string }
  | { ok: false; fieldErrors?: Record<string, string>; message?: string };

export async function createCourse(data: CourseFormData): Promise<CourseSaveResult> {
  return prisma.$transaction(async (tx) => {
    const fieldErrors = await checkReferences(tx, data);
    if (fieldErrors) {
      return { ok: false, fieldErrors };
    }
    // Новий курс — завжди чернетка: публікація окремою дією після додавання уроків.
    const course = await tx.course.create({ data: { ...data, isPublished: false }, select: { id: true } });
    return { ok: true, courseId: course.id };
  });
}

export async function updateCourse(courseId: string, data: CourseFormData): Promise<CourseSaveResult> {
  return prisma.$transaction(async (tx) => {
    const exists = await tx.course.findUnique({ where: { id: courseId }, select: { id: true } });
    if (!exists) {
      return { ok: false, message: "Course not found. It may have been deleted already." };
    }
    const fieldErrors = await checkReferences(tx, data);
    if (fieldErrors) {
      return { ok: false, fieldErrors };
    }
    await tx.course.update({ where: { id: courseId }, data });
    return { ok: true, courseId };
  });
}

export async function setCoursePublished(courseId: string, publish: boolean): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const course = await tx.course.findUnique({
      where: { id: courseId },
      select: { id: true, modules: { select: { _count: { select: { lessons: true } } } } },
    });
    if (!course) {
      return { ok: false, message: "Course not found. It may have been deleted already." };
    }
    if (publish) {
      const rule = canPublishCourse(course.modules.map((module) => ({ lessonCount: module._count.lessons })));
      if (!rule.ok) {
        return rule;
      }
    }
    await tx.course.update({ where: { id: courseId }, data: { isPublished: publish } });
    return { ok: true };
  });
}

export type CourseDeleteResult =
  | { ok: true }
  | { ok: false; message: string; suggestUnpublish: boolean; notFound?: boolean };

export async function deleteCourseIfAllowed(courseId: string): Promise<CourseDeleteResult> {
  return prisma.$transaction(async (tx) => {
    // FOR UPDATE на рядку курсу: вставка Enrollment перевіряє зовнішній ключ і бере на курс
    // FOR KEY SHARE, що конфліктує з FOR UPDATE. Тож новий запис на курс не «проскочить» між
    // підрахунком записів і видаленням: він або вже закомічений (і потрапить у count), або
    // чекатиме й отримає помилку, бо курсу вже немає.
    const locked = await tx.$queryRaw<{ id: string; isPublished: boolean }[]>`
      SELECT id, "isPublished" FROM "courses" WHERE id = ${courseId} FOR UPDATE`;
    const course = locked[0];
    if (!course) {
      return { ok: false, message: "Course not found. It may have been deleted already.", suggestUnpublish: false, notFound: true };
    }
    const enrollmentCount = await tx.enrollment.count({ where: { courseId } });
    const rule = canDeleteCourse({ enrollmentCount, isPublished: course.isPublished });
    if (!rule.ok) {
      return rule;
    }
    await tx.course.delete({ where: { id: courseId } });
    return { ok: true };
  });
}

// --- Категорії ---

export async function loadCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { courses: true } } },
  });
}

export async function saveCategory(categoryId: string | null, name: string): Promise<RuleResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.category.findMany({ select: { id: true, name: true, slug: true } });
      if (categoryId && !existing.some((category) => category.id === categoryId)) {
        return { ok: false, message: "Category not found. It may have been deleted already." };
      }
      if (isDuplicateCategoryName(name, existing, categoryId ?? undefined)) {
        return { ok: false, message: `Category “${name}” already exists.` };
      }
      if (categoryId) {
        // Slug не змінюємо при перейменуванні: посилання каталогу на категорію лишаються робочими.
        await tx.category.update({ where: { id: categoryId }, data: { name } });
      } else {
        const slug = uniqueSlug(name, new Set(existing.map((category) => category.slug)));
        await tx.category.create({ data: { name, slug } });
      }
      return { ok: true };
    });
  } catch (error) {
    // Паралельне створення з тим самим slug — унікальний індекс спрацював.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "This category was just created. Refresh the page." };
    }
    throw error;
  }
}

async function deleteReference(kind: "category" | "instructor", id: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const courseCount =
      kind === "category"
        ? await tx.course.count({ where: { categoryId: id } })
        : await tx.course.count({ where: { instructorId: id } });
    const rule = canDeleteReference(kind, courseCount);
    if (!rule.ok) {
      return rule;
    }
    const { count } =
      kind === "category"
        ? await tx.category.deleteMany({ where: { id } })
        : await tx.instructor.deleteMany({ where: { id } });
    return count > 0 ? { ok: true } : { ok: false, message: "Item not found. It may have been deleted already." };
  });
}

export function deleteCategory(categoryId: string): Promise<RuleResult> {
  return deleteReference("category", categoryId);
}

// --- Викладачі ---

export async function loadInstructorsWithCounts() {
  return prisma.instructor.findMany({
    orderBy: { fullName: "asc" },
    select: { id: true, fullName: true, bio: true, photoUrl: true, _count: { select: { courses: true } } },
  });
}

export async function saveInstructor(instructorId: string | null, data: InstructorFormData): Promise<RuleResult> {
  if (!instructorId) {
    await prisma.instructor.create({ data });
    return { ok: true };
  }
  const { count } = await prisma.instructor.updateMany({ where: { id: instructorId }, data });
  return count > 0 ? { ok: true } : { ok: false, message: "Instructor not found. It may have been deleted already." };
}

export function deleteInstructor(instructorId: string): Promise<RuleResult> {
  return deleteReference("instructor", instructorId);
}
