import { Prisma } from "@prisma/client";
import type { RuleResult } from "./course-rules";
import { prisma } from "./prisma";
import { canDeleteAssignment, canDeleteQuestion, canDeleteTest, type QuestionInput } from "./test-validation";

// Доступ до БД для тестів модулів і практичних завдань в адмінці (Епік 14, частина 3).
//
// IDOR: тест/питання/завдання шукаються лише всередині courseId з URL
// (test.module.courseId, assignment.lesson.module.courseId).
//
// Історія спроб: TestAttempt зберігає лише числа (correctCount/wrongCount/percent) і не
// посилається на питання чи відповіді, тож редагування питань старі результати не ламає
// (вони лишаються «як були на момент проходження»). Каскадом їх стирає лише видалення
// тесту — тому тест зі спробами не видаляємо (canDeleteTest).

const NOT_FOUND: RuleResult = { ok: false, message: "This item was not found in this course. It may have been deleted already." };

export async function loadModuleTestEditor(courseId: string, moduleId: string) {
  return prisma.module.findFirst({
    where: { id: moduleId, courseId },
    select: {
      id: true,
      title: true,
      course: { select: { id: true, title: true } },
      test: {
        select: {
          id: true,
          title: true,
          _count: { select: { attempts: true } },
          // Той самий порядок, що бачить студент (src/lib/test-data.ts).
          questions: {
            orderBy: { id: "asc" },
            select: {
              id: true,
              text: true,
              allowMultiple: true,
              answers: { orderBy: { id: "asc" }, select: { id: true, text: true, isCorrect: true } },
            },
          },
        },
      },
    },
  });
}

/** Відповіді створюємо по черзі: cuid зростає, тож orderBy id зберігає порядок із форми. */
async function createAnswers(tx: Prisma.TransactionClient, questionId: string, question: QuestionInput) {
  for (const answer of question.answers) {
    await tx.answer.create({ data: { questionId, text: answer.text, isCorrect: answer.isCorrect } });
  }
}

export async function createTestWithQuestion(
  courseId: string,
  moduleId: string,
  title: string,
  question: QuestionInput,
): Promise<RuleResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const moduleRow = await tx.module.findFirst({ where: { id: moduleId, courseId }, select: { id: true } });
      if (!moduleRow) {
        return NOT_FOUND;
      }
      const test = await tx.test.create({ data: { moduleId, title }, select: { id: true } });
      const created = await tx.question.create({
        data: { testId: test.id, text: question.text, allowMultiple: question.allowMultiple },
        select: { id: true },
      });
      await createAnswers(tx, created.id, question);
      return { ok: true };
    });
  } catch (error) {
    // Test.moduleId унікальний: тест для модуля вже створили в іншій вкладці.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "A test already exists for this module. Refresh the page." };
    }
    throw error;
  }
}

async function findTestInCourse(tx: Prisma.TransactionClient, courseId: string, testId: string) {
  return tx.test.findFirst({ where: { id: testId, module: { courseId } }, select: { id: true } });
}

export async function renameTest(courseId: string, testId: string, title: string): Promise<RuleResult> {
  const { count } = await prisma.test.updateMany({ where: { id: testId, module: { courseId } }, data: { title } });
  return count > 0 ? { ok: true } : NOT_FOUND;
}

export async function saveQuestion(
  courseId: string,
  testId: string,
  questionId: string | null,
  question: QuestionInput,
): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    if (!(await findTestInCourse(tx, courseId, testId))) {
      return NOT_FOUND;
    }
    if (!questionId) {
      const created = await tx.question.create({
        data: { testId, text: question.text, allowMultiple: question.allowMultiple },
        select: { id: true },
      });
      await createAnswers(tx, created.id, question);
      return { ok: true };
    }
    const { count } = await tx.question.updateMany({
      where: { id: questionId, testId },
      data: { text: question.text, allowMultiple: question.allowMultiple },
    });
    if (count === 0) {
      return NOT_FOUND;
    }
    // На відповіді не посилається жодна інша таблиця — замінюємо набір повністю.
    await tx.answer.deleteMany({ where: { questionId } });
    await createAnswers(tx, questionId, question);
    return { ok: true };
  });
}

export async function deleteQuestion(courseId: string, testId: string, questionId: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    // Блокуємо тест, щоб два паралельні видалення не прибрали останні два питання разом.
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT t.id FROM "tests" t JOIN "modules" m ON m.id = t."moduleId"
      WHERE t.id = ${testId} AND m."courseId" = ${courseId} FOR UPDATE OF t`;
    if (locked.length === 0) {
      return NOT_FOUND;
    }
    const exists = await tx.question.findFirst({ where: { id: questionId, testId }, select: { id: true } });
    if (!exists) {
      return NOT_FOUND;
    }
    const rule = canDeleteQuestion(await tx.question.count({ where: { testId } }));
    if (!rule.ok) {
      return rule;
    }
    await tx.question.delete({ where: { id: questionId } });
    return { ok: true };
  });
}

export async function deleteTest(courseId: string, testId: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    // FOR UPDATE: вставка TestAttempt перевіряє FK і бере FOR KEY SHARE на тест — нова спроба
    // не «проскочить» між підрахунком і видаленням.
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT t.id FROM "tests" t JOIN "modules" m ON m.id = t."moduleId"
      WHERE t.id = ${testId} AND m."courseId" = ${courseId} FOR UPDATE OF t`;
    if (locked.length === 0) {
      return NOT_FOUND;
    }
    const rule = canDeleteTest(await tx.testAttempt.count({ where: { testId } }));
    if (!rule.ok) {
      return rule;
    }
    await tx.test.delete({ where: { id: testId } });
    return { ok: true };
  });
}

// --- Практичні завдання ---

export async function loadLessonAssignments(courseId: string, lessonId: string) {
  return prisma.assignment.findMany({
    where: { lessonId, lesson: { module: { courseId } } },
    orderBy: { id: "asc" },
    select: { id: true, taskText: true, _count: { select: { submissions: true } } },
  });
}

export async function addAssignment(courseId: string, lessonId: string, taskText: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const lesson = await tx.lesson.findFirst({ where: { id: lessonId, module: { courseId } }, select: { id: true } });
    if (!lesson) {
      return NOT_FOUND;
    }
    await tx.assignment.create({ data: { lessonId, taskText } });
    return { ok: true };
  });
}

export async function updateAssignment(courseId: string, assignmentId: string, taskText: string): Promise<RuleResult> {
  const { count } = await prisma.assignment.updateMany({
    where: { id: assignmentId, lesson: { module: { courseId } } },
    data: { taskText },
  });
  return count > 0 ? { ok: true } : NOT_FOUND;
}

export async function deleteAssignment(courseId: string, assignmentId: string): Promise<RuleResult> {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT a.id FROM "assignments" a JOIN "lessons" l ON l.id = a."lessonId" JOIN "modules" m ON m.id = l."moduleId"
      WHERE a.id = ${assignmentId} AND m."courseId" = ${courseId} FOR UPDATE OF a`;
    if (locked.length === 0) {
      return NOT_FOUND;
    }
    const rule = canDeleteAssignment(await tx.assignmentSubmission.count({ where: { assignmentId } }));
    if (!rule.ok) {
      return rule;
    }
    await tx.assignment.delete({ where: { id: assignmentId } });
    return { ok: true };
  });
}
