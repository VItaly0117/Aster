import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { completeLesson } from "@/lib/lesson-progress-data";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// "Завершити урок" — Епік 7. POST -> { progressPercent, nextLessonId, courseCompleted, certificateNumber }.
// certificateNumber — номер сертифіката (Епік 11), коли курс пройдено повністю, інакше null.
// 401 — не авторизований, 403 — не записаний на курс, 404 — урок не знайдено.
export async function POST(_request: Request, { params }: RouteContext<"/api/lessons/[lessonId]/complete">) {
  // getCurrentUser, а не requireUser: API має відповідати 401 JSON, а не редиректом на /login.
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You need to log in" }, { status: 401 });
  }
  const rateLimit = limiters.completeLesson.check(user.id);
  if (!rateLimit.allowed) {
    return tooManyRequestsResponse(rateLimit.retryAfterSeconds);
  }
  const { lessonId } = await params;

  try {
    const result = await completeLesson(user.id, lessonId);
    if (result.type === "not_found") {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }
    if (result.type === "not_enrolled") {
      return NextResponse.json({ error: "Enroll in the course first" }, { status: 403 });
    }
    const { progressPercent, nextLessonId, courseCompleted } = result.state;
    return NextResponse.json({
      progressPercent,
      nextLessonId,
      courseCompleted,
      certificateNumber: result.certificateNumber,
    });
  } catch (error) {
    console.error("[lesson] completeLesson:", error);
    return NextResponse.json({ error: "We could not save your progress. Please try again later." }, { status: 500 });
  }
}
