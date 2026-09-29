import type { Prisma } from "@prisma/client";
import type { AuthenticatedUser } from "./auth-guards";
import { prisma } from "./prisma";
import type { QuizQuestion } from "./quiz";

// Завантаження тесту модуля з БД (Епік 9). Уся логіка оцінювання — у чистих
// src/lib/quiz.ts, grading.ts і test-submission.ts; тут лише читання з Prisma.

export interface LoadedTest {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
  courseId: string;
  courseTitle: string;
  isCoursePublished: boolean;
  /** Повні питання З правильними відповідями — на клієнт віддавати тільки через toClientQuiz(). */
  questions: QuizQuestion[];
}

/** Тест шукається за власним id (API) або за id модуля (сторінка): обидва поля унікальні. */
export async function loadTest(where: Prisma.TestWhereUniqueInput): Promise<LoadedTest | null> {
  const test = await prisma.test.findUnique({
    where,
    select: {
      id: true,
      title: true,
      moduleId: true,
      module: {
        select: {
          title: true,
          course: { select: { id: true, title: true, isPublished: true } },
        },
      },
      questions: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          text: true,
          allowMultiple: true,
          answers: {
            orderBy: { id: "asc" },
            select: { id: true, text: true, isCorrect: true },
          },
        },
      },
    },
  });
  if (!test) {
    return null;
  }

  return {
    id: test.id,
    title: test.title,
    moduleId: test.moduleId,
    moduleTitle: test.module.title,
    courseId: test.module.course.id,
    courseTitle: test.module.course.title,
    isCoursePublished: test.module.course.isPublished,
    questions: test.questions,
  };
}

/** Студент має бути записаний на курс; адміністратор бачить усе (для перевірки контенту). */
export async function canAccessCourse(
  user: Pick<AuthenticatedUser, "id" | "role">,
  courseId: string,
): Promise<boolean> {
  if (user.role === "ADMIN") {
    return true;
  }
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId } },
    select: { id: true },
  });
  return enrollment !== null;
}
