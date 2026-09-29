import type {
  EnrollmentStatus,
  LessonContentType,
  PrismaClient,
  SubmissionStatus,
} from "@prisma/client";
import { issueCertificateIfMissing, shouldRetryCertificateIssue } from "./certificate-issue";
import { getCourseCompletionState, type CourseCompletionState } from "./lesson-progress";
import { prisma } from "./prisma";

// Доступ до БД для сторінки уроку та "Завершити урок" (Епіки 7, 8, 10).
// Обчислення — у чистих src/lib/lesson-progress.ts і src/lib/lesson-nav.ts.

type PrismaTransaction = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends"
>;

export interface CourseOutlineLesson {
  id: string;
  title: string;
}

export interface CourseOutlineModule {
  id: string;
  title: string;
  lessons: CourseOutlineLesson[];
  /** У модуля є тест (Test.moduleId унікальний — максимум один). */
  hasTest: boolean;
}

export interface LessonAssignmentView {
  id: string;
  taskText: string;
  lastSubmission: { status: SubmissionStatus; submittedAt: Date; answerText: string } | null;
}

export interface LessonPageData {
  course: { id: string; title: string };
  module: { id: string; title: string };
  lesson: {
    id: string;
    title: string;
    contentType: LessonContentType;
    content: string;
    materials: { id: string; title: string; fileUrl: string; fileType: string | null }[];
  };
  assignments: LessonAssignmentView[];
  outline: CourseOutlineModule[];
  orderedLessonIds: string[];
  enrollmentStatus: EnrollmentStatus | null;
  completedLessonIds: string[];
  /** Номер сертифіката за цей курс (Епік 11), якщо вже виданий. */
  certificateNumber: string | null;
}

export type LessonPageResult =
  | { type: "ok"; data: LessonPageData }
  | { type: "not_found" }
  | { type: "error" };

function flattenOutline(outline: CourseOutlineModule[]): string[] {
  return outline.flatMap((module) => module.lessons.map((lesson) => lesson.id));
}

async function loadCourseOutline(
  db: PrismaTransaction,
  courseId: string,
): Promise<CourseOutlineModule[]> {
  const modules = await db.module.findMany({
    where: { courseId },
    orderBy: { orderIndex: "asc" },
    select: {
      id: true,
      title: true,
      lessons: { orderBy: { orderIndex: "asc" }, select: { id: true, title: true } },
      test: { select: { id: true } },
    },
  });
  return modules.map(({ test, ...module }) => ({ ...module, hasTest: test !== null }));
}

export async function loadLessonPageData(
  courseId: string,
  lessonId: string,
  userId: string,
): Promise<LessonPageResult> {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        title: true,
        contentType: true,
        content: true,
        materials: { select: { id: true, title: true, fileUrl: true, fileType: true } },
        assignments: {
          select: {
            id: true,
            taskText: true,
            submissions: {
              where: { userId },
              orderBy: { submittedAt: "desc" },
              take: 1,
              select: { status: true, submittedAt: true, answerText: true },
            },
          },
        },
        module: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, title: true, isPublished: true } },
          },
        },
      },
    });

    const course = lesson?.module.course;
    // Урок з іншого курсу (підмінений courseId в URL) або неопублікований курс — 404.
    if (!lesson || !course || course.id !== courseId || !course.isPublished) {
      return { type: "not_found" };
    }

    const [outline, enrollment, completions, certificate] = await Promise.all([
      loadCourseOutline(prisma, courseId),
      prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId } },
        select: { status: true },
      }),
      prisma.lessonCompletion.findMany({
        where: { userId, lesson: { module: { courseId } } },
        select: { lessonId: true },
      }),
      prisma.certificate.findFirst({
        where: { userId, courseId },
        select: { certificateNumber: true },
      }),
    ]);

    return {
      type: "ok",
      data: {
        course: { id: course.id, title: course.title },
        module: { id: lesson.module.id, title: lesson.module.title },
        lesson: {
          id: lesson.id,
          title: lesson.title,
          contentType: lesson.contentType,
          content: lesson.content,
          materials: lesson.materials,
        },
        assignments: lesson.assignments.map((assignment) => ({
          id: assignment.id,
          taskText: assignment.taskText,
          lastSubmission: assignment.submissions[0] ?? null,
        })),
        outline,
        orderedLessonIds: flattenOutline(outline),
        enrollmentStatus: enrollment?.status ?? null,
        completedLessonIds: completions.map((completion) => completion.lessonId),
        certificateNumber: certificate?.certificateNumber ?? null,
      },
    };
  } catch (error) {
    console.error("[lesson] Не вдалося завантажити урок:", error);
    return { type: "error" };
  }
}

export type CompleteLessonResult =
  | { type: "ok"; state: CourseCompletionState; certificateNumber: string | null }
  | { type: "not_found" }
  | { type: "not_enrolled" };

/**
 * Mark a lesson completed and, if it was the last one, move the enrollment to COMPLETED
 * and issue the certificate (Епік 11) — усе в одній транзакції, щоб прогрес, статус запису
 * і сертифікат не розійшлися.
 *
 * Колізія номера сертифіката (P2002) перериває транзакцію в Postgres, тому повторюється
 * вся транзакція з наступним sequence (до MAX_CERTIFICATE_ISSUE_ATTEMPTS разів). Повтор
 * безпечний: upsert завершення уроку й видача сертифіката ідемпотентні.
 */
export async function completeLesson(userId: string, lessonId: string): Promise<CompleteLessonResult> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await completeLessonOnce(userId, lessonId, attempt);
    } catch (error) {
      if (!shouldRetryCertificateIssue(error, attempt)) {
        throw error;
      }
    }
  }
}

async function completeLessonOnce(
  userId: string,
  lessonId: string,
  attempt: number,
): Promise<CompleteLessonResult> {
  return prisma.$transaction(async (tx): Promise<CompleteLessonResult> => {
    const lesson = await tx.lesson.findUnique({
      where: { id: lessonId },
      select: { module: { select: { course: { select: { id: true, isPublished: true } } } } },
    });
    const course = lesson?.module.course;
    if (!course || !course.isPublished) {
      return { type: "not_found" };
    }

    const enrollment = await tx.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: course.id } },
      select: { id: true, status: true },
    });
    if (!enrollment) {
      return { type: "not_enrolled" };
    }

    // @@unique([userId, lessonId]) робить повторне натискання кнопки ідемпотентним.
    await tx.lessonCompletion.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId },
      update: {},
    });

    const [outline, completions] = await Promise.all([
      loadCourseOutline(tx, course.id),
      tx.lessonCompletion.findMany({
        where: { userId, lesson: { module: { courseId: course.id } } },
        select: { lessonId: true },
      }),
    ]);
    const state = getCourseCompletionState(
      flattenOutline(outline),
      completions.map((completion) => completion.lessonId),
    );

    let certificateNumber: string | null = null;
    if (state.courseCompleted) {
      if (enrollment.status !== "COMPLETED") {
        await tx.enrollment.update({ where: { id: enrollment.id }, data: { status: "COMPLETED" } });
      }
      // Видаємо й тоді, коли запис уже COMPLETED: курси, завершені до появи Епіка 11,
      // отримають сертифікат при наступному натисканні "Завершити урок".
      certificateNumber = await issueCertificateIfMissing(tx, {
        userId,
        courseId: course.id,
        attempt,
        now: new Date(),
      });
    }

    return { type: "ok", state, certificateNumber };
  });
}
