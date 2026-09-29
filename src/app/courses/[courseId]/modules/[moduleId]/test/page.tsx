import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { toClientQuiz } from "@/lib/quiz";
import { canAccessCourse, loadTest, type LoadedTest } from "@/lib/test-data";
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
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Дані тимчасово недоступні. Спробуйте пізніше.
        </p>
      </main>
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
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <nav aria-label="Навігація" className="mb-4 text-sm text-neutral-500">
        <Link href="/" className="underline">
          Головна
        </Link>{" "}
        /{" "}
        <Link href={`/courses/${test.courseId}`} className="underline">
          {test.courseTitle}
        </Link>{" "}
        / Тест: {test.moduleTitle}
      </nav>
      <h1 className="text-2xl font-semibold">{test.title}</h1>
      {lastAttempt && (
        <p className="mt-2 text-sm text-neutral-600">
          Останній результат: {lastAttempt.correctCount}/
          {lastAttempt.correctCount + lastAttempt.wrongCount} — {lastAttempt.percent}%
        </p>
      )}
      {test.questions.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">У цьому тесті ще немає питань.</p>
      ) : (
        <QuizForm testId={test.id} questions={toClientQuiz(test.questions)} />
      )}
    </main>
  );
}
