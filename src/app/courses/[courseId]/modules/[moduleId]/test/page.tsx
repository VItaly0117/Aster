import { Breadcrumbs } from "@/components/breadcrumbs";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { toClientQuiz } from "@/lib/quiz";
import { canAccessCourse, loadTest, type LoadedTest } from "@/lib/test-data";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell } from "@/components/ui/page";
import { QuizForm } from "./quiz-form";

export const dynamic = "force-dynamic";

// Тест модуля — Епік 9 (docs/07-task-backlog.md). Сторінка сама перевіряє вхід і запис на
// курс: src/proxy.ts захищає лише /dashboard та /admin.

interface LastAttempt {
  correctCount: number;
  wrongCount: number;
  percent: number;
}

type PageData =
  | { status: "ok"; test: LoadedTest | null; allowed: boolean; lastAttempt: LastAttempt | null }
  | { status: "unavailable" };

async function loadPageData(
  user: Awaited<ReturnType<typeof requireUser>>,
  moduleId: string,
): Promise<PageData> {
  try {
    const test = await loadTest({ moduleId });
    if (!test) {
      return { status: "ok", test: null, allowed: false, lastAttempt: null };
    }
    const allowed = await canAccessCourse(user, test.courseId);
    const lastAttempt = allowed
      ? await prisma.testAttempt.findFirst({
          where: { userId: user.id, testId: test.id },
          orderBy: { passedAt: "desc" },
          select: { correctCount: true, wrongCount: true, percent: true },
        })
      : null;
    return { status: "ok", test, allowed, lastAttempt };
  } catch {
    return { status: "unavailable" };
  }
}

export default async function ModuleTestPage({
  params,
}: {
  params: Promise<{ courseId: string; moduleId: string }>;
}) {
  const user = await requireUser();
  const { courseId, moduleId } = await params;

  const data = await loadPageData(user, moduleId);
  if (data.status === "unavailable") {
    return (
      <PageShell width="reading">
        <EmptyState title="The data is temporarily unavailable">Please try again later.</EmptyState>
      </PageShell>
    );
  }

  const { test, allowed, lastAttempt } = data;
  if (!test || test.courseId !== courseId || (!test.isCoursePublished && user.role !== "ADMIN")) {
    notFound();
  }
  if (!allowed) {
    redirect(`/courses/${courseId}`);
  }

  return (
    <PageShell width="reading">
      <Breadcrumbs items={[{ label: test.courseTitle, href: `/courses/${test.courseId}` }, { label: test.moduleTitle }, { label: test.title }]} />
      <PageHeading eyebrow="Module test" title={test.title} />
      {lastAttempt && (
        <Alert tone="info">
          Latest result: {lastAttempt.correctCount}/
          {lastAttempt.correctCount + lastAttempt.wrongCount} — {lastAttempt.percent}%
        </Alert>
      )}
      {test.questions.length === 0 ? (
        <EmptyState title="This test has no questions yet." />
      ) : (
        <QuizForm testId={test.id} courseId={test.courseId} questions={toClientQuiz(test.questions)} />
      )}
    </PageShell>
  );
}
