import type { LessonContentType, Prisma } from "@prisma/client";
import { canDeleteContent } from "./content-rules";
import { moveInOrder, orderedIds, toOrderUpdates, type MoveDirection } from "./content-order";
import type { RuleResult } from "./course-rules";
import type { LessonFormData, MaterialFormData } from "./lesson-validation";
import { prisma } from "./prisma";

// Доступ до БД для структури курсу в адмінці (Епік 14, частина 2).
//
// Захист від IDOR: кожна операція отримує courseId з URL і шукає модуль/урок/матеріал ЛИШЕ
// всередині цього курсу (where: { id, courseId } / { id, module: { courseId } }). Підмінений
// id з іншого курсу просто «не знаходиться».

const NOT_FOUND: RuleResult = { ok: false, message: "This item was not found in this course. It may have been deleted already." };

export async function loadCourseContent(courseId: string) {
  return prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      title: true,
      isPublished: true,
      modules: {
        orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
        select: {
          id: true,
          title: true,
          orderIndex: true,
          test: { select: { id: true, _count: { select: { questions: true } } } },
          lessons: {
            orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
            select: {
              id: true,
              title: true,
              contentType: true,
              orderIndex: true,
              _count: { select: { materials: true, assignments: true, lessonCompletions: true } },
            },
          },
        },
      },
    },
  });
}

export type CourseContent = NonNullable<Awaited<ReturnType<typeof loadCourseContent>>>;

export async function loadLessonForEdit(courseId: string, lessonId: string) {
  return prisma.lesson.findFirst({
    where: { id: lessonId, module: { courseId } },
    select: {
      id: true,
      title: true,
      contentType: true,
      content: true,
      moduleId: true,
      module: { select: { title: true, course: { select: { id: true, title: true } } } },
      materials: { orderBy: { id: "asc" }, select: { id: true, title: true, fileUrl: true, fileType: true } },
    },
  });
}

export async function loadModuleInCourse(courseId: string, moduleId: string) {
  return prisma.module.findFirst({
    where: { id: moduleId, courseId },
    select: { id: true, title: true, course: { select: { id: true, title: true } } },
  });
}

// --- Модулі ---

export async function createModule(courseId: string, title: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const course = await tx.course.findUnique({ where: { id: courseId }, select: { id: true } });
    if (!course) {
      return NOT_FOUND;
    }
    const last = await tx.module.aggregate({ where: { courseId }, _max: { orderIndex: true } });
    await tx.module.create({ data: { courseId, title, orderIndex: (last._max.orderIndex ?? -1) + 1 } });
    return { ok: true };
  });
}

export async function renameModule(courseId: string, moduleId: string, title: string): Promise<RuleResult> {
  const { count } = await prisma.module.updateMany({ where: { id: moduleId, courseId }, data: { title } });
  return count > 0 ? { ok: true } : NOT_FOUND;
}

/**
 * Переміщення в одній транзакції: рядки сусідів блокуються (FOR UPDATE), порядок
 * нормалізується до 0..n-1 і записується повністю — паралельні кліки не створять дублікатів.
 */
async function applyMove(
  rows: { id: string; orderIndex: number }[],
  id: string,
  direction: MoveDirection,
  write: (id: string, orderIndex: number) => Promise<unknown>,
): Promise<RuleResult> {
  const current = orderedIds(rows);
  if (!current.includes(id)) {
    return NOT_FOUND;
  }
  const next = moveInOrder(current, id, direction);
  if (!next) {
    // Уже перший/останній — нічого не робимо, це не помилка.
    return { ok: true };
  }
  const before = new Map(rows.map((row) => [row.id, row.orderIndex]));
  for (const update of toOrderUpdates(next)) {
    if (before.get(update.id) !== update.orderIndex) {
      await write(update.id, update.orderIndex);
    }
  }
  return { ok: true };
}

export async function moveModule(courseId: string, moduleId: string, direction: MoveDirection): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ id: string; orderIndex: number }[]>`
      SELECT id, "orderIndex" FROM "modules" WHERE "courseId" = ${courseId} ORDER BY id FOR UPDATE`;
    return applyMove(rows, moduleId, direction, (id, orderIndex) =>
      tx.module.update({ where: { id }, data: { orderIndex } }),
    );
  });
}

async function contentDeleteCheck(
  tx: Prisma.TransactionClient,
  courseId: string,
  scope: { moduleId: string } | { lessonId: string },
) {
  const lessonWhere: Prisma.LessonWhereInput =
    "moduleId" in scope ? { moduleId: scope.moduleId } : { id: scope.lessonId };
  const [course, completionCount, submissionCount, attemptCount, totalLessons, deletedLessons] = await Promise.all([
    tx.course.findUnique({ where: { id: courseId }, select: { isPublished: true } }),
    tx.lessonCompletion.count({ where: { lesson: lessonWhere } }),
    tx.assignmentSubmission.count({ where: { assignment: { lesson: lessonWhere } } }),
    "moduleId" in scope ? tx.testAttempt.count({ where: { test: { moduleId: scope.moduleId } } }) : 0,
    tx.lesson.count({ where: { module: { courseId } } }),
    tx.lesson.count({ where: lessonWhere }),
  ]);
  return {
    completionCount,
    submissionCount,
    attemptCount,
    courseIsPublished: course?.isPublished ?? false,
    remainingLessonCount: totalLessons - deletedLessons,
  };
}

/** Counts shown on the delete confirmation page (the action re-checks them in its transaction). */
export async function loadDeleteImpact(courseId: string, scope: { moduleId: string } | { lessonId: string }) {
  return prisma.$transaction((tx) => contentDeleteCheck(tx, courseId, scope));
}

export async function deleteModule(courseId: string, moduleId: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    // Блокуємо модуль: паралельне «Завершити урок» чекатиме й не додасть прогрес у видалюваний модуль непомітно.
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "modules" WHERE id = ${moduleId} AND "courseId" = ${courseId} FOR UPDATE`;
    if (locked.length === 0) {
      return NOT_FOUND;
    }
    const rule = canDeleteContent("module", await contentDeleteCheck(tx, courseId, { moduleId }));
    if (!rule.ok) {
      return rule;
    }
    await tx.module.delete({ where: { id: moduleId } });
    // Закриваємо «дірку» в порядку решти модулів.
    const rest = await tx.module.findMany({ where: { courseId }, select: { id: true, orderIndex: true } });
    for (const update of toOrderUpdates(orderedIds(rest))) {
      await tx.module.update({ where: { id: update.id }, data: { orderIndex: update.orderIndex } });
    }
    return { ok: true };
  });
}

// --- Уроки ---

export type LessonSaveResult = { ok: true; lessonId: string } | { ok: false; message: string };

export async function createLesson(courseId: string, moduleId: string, data: LessonFormData): Promise<LessonSaveResult> {
  return prisma.$transaction(async (tx) => {
    const moduleRow = await tx.module.findFirst({ where: { id: moduleId, courseId }, select: { id: true } });
    if (!moduleRow) {
      return { ok: false, message: "Module not found in this course." };
    }
    const last = await tx.lesson.aggregate({ where: { moduleId }, _max: { orderIndex: true } });
    const lesson = await tx.lesson.create({
      data: { ...data, contentType: data.contentType as LessonContentType, moduleId, orderIndex: (last._max.orderIndex ?? -1) + 1 },
      select: { id: true },
    });
    return { ok: true, lessonId: lesson.id };
  });
}

export async function updateLesson(courseId: string, lessonId: string, data: LessonFormData): Promise<LessonSaveResult> {
  const { count } = await prisma.lesson.updateMany({
    where: { id: lessonId, module: { courseId } },
    data: { ...data, contentType: data.contentType as LessonContentType },
  });
  return count > 0 ? { ok: true, lessonId } : { ok: false, message: "Lesson not found in this course." };
}

export async function moveLesson(courseId: string, lessonId: string, direction: MoveDirection): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.findFirst({ where: { id: lessonId, module: { courseId } }, select: { moduleId: true } });
    if (!lesson) {
      return NOT_FOUND;
    }
    const rows = await tx.$queryRaw<{ id: string; orderIndex: number }[]>`
      SELECT id, "orderIndex" FROM "lessons" WHERE "moduleId" = ${lesson.moduleId} ORDER BY id FOR UPDATE`;
    return applyMove(rows, lessonId, direction, (id, orderIndex) =>
      tx.lesson.update({ where: { id }, data: { orderIndex } }),
    );
  });
}

export async function deleteLesson(courseId: string, lessonId: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string; moduleId: string }[]>`
      SELECT l.id, l."moduleId" FROM "lessons" l JOIN "modules" m ON m.id = l."moduleId"
      WHERE l.id = ${lessonId} AND m."courseId" = ${courseId} FOR UPDATE OF l`;
    const lesson = locked[0];
    if (!lesson) {
      return NOT_FOUND;
    }
    const rule = canDeleteContent("lesson", await contentDeleteCheck(tx, courseId, { lessonId }));
    if (!rule.ok) {
      return rule;
    }
    await tx.lesson.delete({ where: { id: lessonId } });
    const rest = await tx.lesson.findMany({ where: { moduleId: lesson.moduleId }, select: { id: true, orderIndex: true } });
    for (const update of toOrderUpdates(orderedIds(rest))) {
      await tx.lesson.update({ where: { id: update.id }, data: { orderIndex: update.orderIndex } });
    }
    return { ok: true };
  });
}

// --- Матеріали ---

export async function addMaterial(courseId: string, lessonId: string, data: MaterialFormData): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.findFirst({ where: { id: lessonId, module: { courseId } }, select: { id: true } });
    if (!lesson) {
      return NOT_FOUND;
    }
    await tx.material.create({ data: { ...data, lessonId } });
    return { ok: true };
  });
}

export async function deleteMaterial(courseId: string, lessonId: string, materialId: string): Promise<RuleResult> {
  const { count } = await prisma.material.deleteMany({
    where: { id: materialId, lessonId, lesson: { module: { courseId } } },
  });
  return count > 0 ? { ok: true } : NOT_FOUND;
}
