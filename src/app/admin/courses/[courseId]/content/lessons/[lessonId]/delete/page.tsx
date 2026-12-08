import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDeleteImpact, loadLessonForEdit } from "@/lib/admin-content-data";
import { DeleteImpact } from "../../../delete-impact";
import { alertClassName } from "@/lib/ui-variants";

// Підтвердження видалення уроку — Епік 14.
export const dynamic = "force-dynamic";

export default async function DeleteLessonPage({ params }: PageProps<"/admin/courses/[courseId]/content/lessons/[lessonId]/delete">) {
  const { courseId, lessonId } = await params;
  let data: { lesson: Awaited<ReturnType<typeof loadLessonForEdit>>; impact: Awaited<ReturnType<typeof loadDeleteImpact>> } | null = null;
  try {
    const lesson = await loadLessonForEdit(courseId, lessonId);
    data = { lesson, impact: await loadDeleteImpact(courseId, { lessonId }) };
  } catch (error) {
    console.error("[admin/content] Failed to load the lesson:", error);
  }
  if (!data) {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the lesson. Please refresh the page later.
        </p>
      </main>
    );
  }
  if (!data.lesson) {
    notFound();
  }
  return (
    <main className="max-w-2xl">
      <Link href={`/admin/courses/${courseId}/content/lessons/${lessonId}`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to lesson
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">Delete lesson “{data.lesson.title}”?</h1>
      <DeleteImpact
        kind="lesson"
        courseId={courseId}
        id={lessonId}
        impact={data.impact}
        cascadeNote="Deleting the lesson also deletes its materials and assignments."
      />
    </main>
  );
}
