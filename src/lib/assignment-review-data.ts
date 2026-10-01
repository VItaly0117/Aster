import { checkSubmissionTransition, toSubmissionWhereInput, type SubmissionFilters, type SubmissionTransitionResult } from "./assignment-review";
import { resolvePageWindow, type PageWindow } from "./pagination";
import { prisma } from "./prisma";

// Доступ до БД для /admin/assignments. Правила — у чистому src/lib/assignment-review.ts.

export const SUBMISSIONS_PAGE_SIZE = 20;

const submissionSelect = {
  id: true,
  status: true,
  submittedAt: true,
  user: { select: { id: true, firstName: true, lastName: true, email: true } },
  assignment: {
    select: {
      id: true,
      taskText: true,
      lesson: { select: { id: true, title: true, module: { select: { title: true, course: { select: { id: true, title: true } } } } } },
    },
  },
} as const;

export async function loadSubmissionList(filters: SubmissionFilters, page: number) {
  const where = toSubmissionWhereInput(filters);
  try {
    const [total, courses] = await Promise.all([
      prisma.assignmentSubmission.count({ where }),
      // У фільтрі — лише курси, де є хоч одне завдання.
      prisma.course.findMany({
        where: { modules: { some: { lessons: { some: { assignments: { some: {} } } } } } },
        orderBy: { title: "asc" },
        select: { id: true, title: true },
      }),
    ]);
    const window = resolvePageWindow(total, page, SUBMISSIONS_PAGE_SIZE);
    const submissions = await prisma.assignmentSubmission.findMany({
      where,
      orderBy: [{ submittedAt: "desc" }, { id: "asc" }],
      skip: window.skip,
      take: window.take,
      select: submissionSelect,
    });
    return { loaded: true as const, submissions, courses, window };
  } catch (error) {
    console.error("[admin/assignments] Не вдалося завантажити відповіді:", error);
    return { loaded: false as const, submissions: [], courses: [], window: resolvePageWindow(0, 1, SUBMISSIONS_PAGE_SIZE) satisfies PageWindow };
  }
}

export async function loadSubmission(id: string) {
  return prisma.assignmentSubmission.findUnique({ where: { id }, select: { ...submissionSelect, answerText: true } });
}

/**
 * SUBMITTED → REVIEWED. Оновлення умовне (where status = SUBMITTED), тож два адміни чи подвійний
 * клік не «перевіряють» відповідь двічі, а перехід назад неможливий навіть у гонці.
 */
export async function markSubmissionReviewed(id: string): Promise<SubmissionTransitionResult> {
  const current = await prisma.assignmentSubmission.findUnique({ where: { id }, select: { status: true } });
  const decision = checkSubmissionTransition(current?.status ?? null, "REVIEWED");
  if (!decision.ok || !decision.changed) {
    return decision;
  }
  const { count } = await prisma.assignmentSubmission.updateMany({
    where: { id, status: "SUBMITTED" },
    data: { status: "REVIEWED" },
  });
  return { ok: true, changed: count === 1 };
}
