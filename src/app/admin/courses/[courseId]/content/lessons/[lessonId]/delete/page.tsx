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
    console.error("[admin/content] Не вдалося завантажити урок:", error);
  }
  if (!data) {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          Не вдалося завантажити урок. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }
  if (!data.lesson) {
    notFound();
  }
  return (
    <main className="max-w-2xl">
      <Link href={`/admin/courses/${courseId}/content/lessons/${lessonId}`} className="text-sm text-brand underline">
        ← До уроку
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Видалити урок «{data.lesson.title}»?</h1>
      <DeleteImpact
        kind="lesson"
        courseId={courseId}
        id={lessonId}
        impact={data.impact}
        cascadeNote="Разом з уроком буде видалено його матеріали та практичні завдання."
      />
    </main>
  );
}
