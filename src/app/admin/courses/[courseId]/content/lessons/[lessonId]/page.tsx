import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadLessonForEdit } from "@/lib/admin-content-data";
import { deleteMaterialAction } from "../../actions";
import { AddMaterialForm, LessonForm } from "../../content-forms";

// Редагування уроку та його матеріалів — Епік 14. Урок шукається лише всередині courseId.
export const dynamic = "force-dynamic";

export default async function EditLessonPage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/content/lessons/[lessonId]">) {
  const { courseId, lessonId } = await params;
  const { created } = await searchParams;
  let lesson: Awaited<ReturnType<typeof loadLessonForEdit>> = null;
  try {
    lesson = await loadLessonForEdit(courseId, lessonId);
  } catch (error) {
    console.error("[admin/content] Не вдалося завантажити урок:", error);
    return (
      <main>
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити урок. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }
  if (!lesson) {
    notFound();
  }

  return (
    <main className="max-w-3xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-blue-600 underline">
        ← До структури курсу
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">{lesson.title}</h1>
      <p className="mt-1 text-sm text-neutral-500">
        {lesson.module.course.title} → {lesson.module.title} ·{" "}
        <Link href={`/courses/${courseId}/lessons/${lesson.id}`} className="text-blue-600 underline">
          Переглянути як студент
        </Link>
      </p>
      {created === "1" && (
        <p role="status" className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          Урок створено.
        </p>
      )}

      <div className="mt-6">
        <LessonForm courseId={courseId} lesson={lesson} />
      </div>

      <section className="mt-10 border-t border-neutral-200 pt-6">
        <h2 className="text-lg font-semibold">Додаткові матеріали</h2>
        {lesson.materials.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">Матеріалів ще немає.</p>
        ) : (
          <ul className="mt-3 divide-y divide-neutral-100 text-sm">
            {lesson.materials.map((material) => (
              <li key={material.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <a href={material.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                    {material.title}
                  </a>
                  {material.fileType && <span className="ml-1 text-xs text-neutral-500">({material.fileType})</span>}
                </span>
                <ActionButton
                  action={deleteMaterialAction}
                  fields={{ courseId, lessonId: lesson.id, materialId: material.id }}
                  label="Видалити"
                  className="text-xs text-red-700 underline"
                />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <AddMaterialForm courseId={courseId} lessonId={lesson.id} />
        </div>
      </section>

      <section className="mt-10 border-t border-neutral-200 pt-6">
        <Link href={`/admin/courses/${courseId}/content/lessons/${lesson.id}/delete`} className="text-sm text-red-700 underline">
          Видалити урок…
        </Link>
      </section>
    </main>
  );
}
