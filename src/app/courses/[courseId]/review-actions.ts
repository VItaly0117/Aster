"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { calculateAverageRating } from "@/lib/reviews";
import { hasReviewProgress } from "@/lib/review-eligibility";
import { validateReview } from "@/lib/review-validation";
import { normalizeUserText } from "@/lib/text-normalize";
import { limiters } from "@/lib/rate-limiters";

export async function saveReview(form: FormData) {
  const user = await requireUser();
  const courseId = form.get("courseId");
  if (typeof courseId !== "string" || !courseId) redirect("/catalog");
  const path = `/courses/${encodeURIComponent(courseId)}`;
  const rateLimit = limiters.saveReview.check(user.id);
  if (!rateLimit.allowed) {
    redirect(`${path}?review=rate_limited&retryAfter=${rateLimit.retryAfterSeconds}#reviews`);
  }
  // Текст відгуку чистимо від невидимих/керівних символів до валідації.
  const rawText = form.get("text");
  const result = validateReview({
    rating: form.get("rating"),
    text: typeof rawText === "string" ? normalizeUserText(rawText, { multiline: true }) : rawText,
  });
  if (!result.ok) redirect(`${path}?review=invalid#reviews`);
  let outcome = "saved";
  try {
    outcome = await prisma.$transaction(async tx => {
      // Блокування курсу серіалізує всі зміни відгуків і кешованого рейтингу.
      await tx.$queryRaw`SELECT id FROM courses WHERE id = ${courseId} FOR UPDATE`;
      const [student, course, enrollment] = await Promise.all([
        tx.user.findUnique({ where: { id: user.id }, select: { isBlocked: true, role: true } }),
        tx.course.findUnique({ where: { id: courseId }, select: { isPublished: true } }),
        tx.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId } } }),
      ]);
      if (!student || student.isBlocked || student.role !== "STUDENT" || !course?.isPublished || !enrollment) return "forbidden";
      const completedLessons = await tx.lessonCompletion.count({ where: { userId: user.id, lesson: { module: { courseId } } } });
      if (!hasReviewProgress({ enrollmentStatus: enrollment.status, completedLessons })) return "no_progress";
      const previous = await tx.review.findFirst({ where: { userId: user.id, courseId }, orderBy: { createdAt: "asc" } });
      // У БД історично шкала 1–10; форма використовує 1–5 зірок.
      const data = { rating: result.value.rating * 2, text: result.value.text || null };
      if (previous) {
        await tx.review.update({ where: { id: previous.id }, data });
        await tx.review.deleteMany({ where: { userId: user.id, courseId, id: { not: previous.id } } });
      } else await tx.review.create({ data: { ...data, userId: user.id, courseId } });
      const ratings = await tx.review.findMany({ where: { courseId }, select: { rating: true } });
      await tx.course.update({ where: { id: courseId }, data: { ratingAvg: calculateAverageRating(ratings.map(item => item.rating)), ratingCount: ratings.length } });
      return "saved";
    });
  } catch { outcome = "unavailable"; }
  revalidatePath(path);
  revalidatePath("/catalog");
  revalidatePath("/");
  redirect(`${path}?review=${outcome}#reviews`);
}
