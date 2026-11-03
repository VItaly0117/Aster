import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { canAccessCourse, loadTest } from "@/lib/test-data";
import { evaluateSubmission, parseSubmissionBody } from "@/lib/test-submission";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// Відправка відповідей на тест модуля — Епік 9. POST { answers: { [questionId]: string[] } }.
// 200 — результат (правильні відповіді НЕ повертаємо), 400 — некоректне тіло, 401 — не увійшов,
// 403 — не записаний на курс, 404 — тесту немає, 503 — БД недоступна.

export async function POST(request: Request, { params }: { params: Promise<{ testId: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You need to log in to your account" }, { status: 401 });
  }
  const rateLimit = limiters.submitTest.check(user.id);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const submitted = parseSubmissionBody(body);
  if (!submitted) {
    return NextResponse.json({ error: "Invalid answer format" }, { status: 400 });
  }

  const { testId } = await params;

  try {
    const test = await loadTest({ id: testId });
    if (!test || (!test.isCoursePublished && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }
    if (!(await canAccessCourse(user, test.courseId))) {
      return NextResponse.json({ error: "Enroll in the course first" }, { status: 403 });
    }

    // Оцінка рахується тільки на сервері; id, яких немає в питанні, ігноруються.
    const { grade, resultLabel } = evaluateSubmission(test.questions, submitted);

    const attempt = await prisma.testAttempt.create({
      data: {
        userId: user.id,
        testId: test.id,
        correctCount: grade.correctCount,
        wrongCount: grade.wrongCount,
        percent: grade.percent,
      },
      select: { id: true },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      correctCount: grade.correctCount,
      wrongCount: grade.wrongCount,
      totalCount: grade.totalCount,
      percent: grade.percent,
      resultLabel,
      perQuestion: grade.perQuestion,
    });
  } catch {
    return NextResponse.json({ error: "The database is temporarily unavailable" }, { status: 503 });
  }
}
