import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { E2E_PASSWORD, STUDENT } from "./accounts";

// Дані для сценаріїв створюємо напряму в БД з унікальним суфіксом: кожен сценарій незалежний
// від інших і від попередніх прогонів (seed лише гарантує демо-акаунти).

export const db = new PrismaClient();

export function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export interface CourseFixture {
  id: string;
  title: string;
  moduleId: string;
  lessonIds: string[];
  /** Для кожного питання — текст правильної відповіді. */
  correctAnswers: string[];
}

/** Published course: 1 module, `lessons` TEXT lessons and a 2-question single-choice test. */
export async function createCourse(options: { price?: number; lessons?: number; published?: boolean } = {}): Promise<CourseFixture> {
  const suffix = uniqueSuffix();
  const title = `E2E курс ${suffix}`;
  const lessonCount = options.lessons ?? 2;
  const course = await db.course.create({
    data: {
      title,
      shortDescription: `Короткий опис курсу ${suffix}.`,
      fullDescription: `Повний опис курсу для E2E-тесту ${suffix}. Уроки, тест і сертифікат.`,
      price: options.price ?? 0,
      durationHours: 3,
      isPublished: options.published ?? true,
      learningOutcomes: ["Пройти E2E-сценарій"],
      modules: {
        create: {
          title: "Модуль 1",
          orderIndex: 0,
          lessons: {
            create: Array.from({ length: lessonCount }, (_, index) => ({
              title: `Урок ${index + 1}`,
              orderIndex: index,
              contentType: "TEXT" as const,
              content: `Текст уроку ${index + 1} для курсу ${suffix}.`,
            })),
          },
          test: {
            create: {
              title: "Тест модуля 1",
              questions: {
                create: [
                  {
                    text: "Скільки буде 2 + 2?",
                    answers: { create: [{ text: "4", isCorrect: true }, { text: "5" }, { text: "22" }] },
                  },
                  {
                    text: "Яка команда показує файли в Linux?",
                    answers: { create: [{ text: "ls", isCorrect: true }, { text: "cd" }] },
                  },
                ],
              },
            },
          },
        },
      },
    },
    include: { modules: { include: { lessons: { orderBy: { orderIndex: "asc" } } } } },
  });
  const moduleRow = course.modules[0];
  return {
    id: course.id,
    title,
    moduleId: moduleRow.id,
    lessonIds: moduleRow.lessons.map((lesson) => lesson.id),
    correctAnswers: ["4", "ls"],
  };
}

export async function createStudent(): Promise<{ id: string; email: string; firstName: string }> {
  const suffix = uniqueSuffix();
  const user = await db.user.create({
    data: {
      email: `e2e-${suffix}@example.com`,
      passwordHash: await bcrypt.hash(E2E_PASSWORD, 10),
      firstName: "Тест",
      lastName: `Студент${suffix}`,
    },
  });
  return { id: user.id, email: user.email, firstName: user.firstName };
}

export async function demoStudentId(): Promise<string> {
  const user = await db.user.findUniqueOrThrow({ where: { email: STUDENT.email }, select: { id: true } });
  return user.id;
}

export async function enroll(userId: string, courseId: string) {
  await db.enrollment.create({ data: { userId, courseId } });
}
