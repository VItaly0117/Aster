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
  const title = `E2E course ${suffix}`;
  const lessonCount = options.lessons ?? 2;
  const course = await db.course.create({
    data: {
      title,
      shortDescription: `Short description of the course ${suffix}.`,
      fullDescription: `Full description of the E2E test course ${suffix}. Lessons, a test and a certificate.`,
      price: options.price ?? 0,
      durationHours: 3,
      isPublished: options.published ?? true,
      learningOutcomes: ["Complete the E2E scenario"],
      modules: {
        create: {
          title: "Module 1",
          orderIndex: 0,
          lessons: {
            create: Array.from({ length: lessonCount }, (_, index) => ({
              title: `Lesson ${index + 1}`,
              orderIndex: index,
              contentType: "TEXT" as const,
              content: `Text of lesson ${index + 1} for the course ${suffix}.`,
            })),
          },
          test: {
            create: {
              title: "Module 1 test",
              questions: {
                create: [
                  {
                    text: "What is 2 + 2?",
                    answers: { create: [{ text: "4", isCorrect: true }, { text: "5" }, { text: "22" }] },
                  },
                  {
                    text: "Which command lists files in Linux?",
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
      firstName: "Test",
      lastName: `Student${suffix}`,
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

export async function completeLesson(userId: string, lessonId: string) {
  await db.lessonCompletion.create({ data: { userId, lessonId } });
}
