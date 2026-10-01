import { NextResponse } from "next/server";
import { MAX_SUBMISSION_LENGTH, validateSubmission } from "@/lib/assignments";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { normalizeUserText } from "@/lib/text-normalize";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// Практичне завдання — Епік 10. POST { answerText } -> 201 { submission }.
// Без автоперевірки (ТЗ не вимагає): відповідь зберігається зі статусом SUBMITTED.

const VALIDATION_MESSAGES = {
  empty: "Відповідь не може бути порожньою",
  too_long: `Відповідь має містити не більше ${MAX_SUBMISSION_LENGTH} символів`,
} as const;

export async function POST(request: Request, { params }: RouteContext<"/api/assignments/[assignmentId]/submit">) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Потрібно увійти" }, { status: 401 });
  }
  const rateLimit = limiters.submitAssignment.check(user.id);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }
  const { assignmentId } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некоректний JSON" }, { status: 400 });
  }
  const answerText =
    typeof body === "object" && body !== null && "answerText" in body && typeof body.answerText === "string"
      ? normalizeUserText(body.answerText, { multiline: true })
      : "";
  const validation = validateSubmission(answerText);
  if (!validation.ok) {
    return NextResponse.json({ error: VALIDATION_MESSAGES[validation.error] }, { status: 400 });
  }

  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      select: { lesson: { select: { module: { select: { course: { select: { id: true, isPublished: true } } } } } } },
    });
    const course = assignment?.lesson.module.course;
    if (!course || !course.isPublished) {
      return NextResponse.json({ error: "Завдання не знайдено" }, { status: 404 });
    }

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
      select: { id: true },
    });
    if (!enrollment) {
      return NextResponse.json({ error: "Спочатку запишіться на курс" }, { status: 403 });
    }

    const submission = await prisma.assignmentSubmission.create({
      data: { assignmentId, userId: user.id, answerText: validation.value },
      select: { id: true, status: true, submittedAt: true },
    });
    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error("[assignment] submit:", error);
    return NextResponse.json({ error: "Не вдалося надіслати відповідь. Спробуйте пізніше." }, { status: 500 });
  }
}
