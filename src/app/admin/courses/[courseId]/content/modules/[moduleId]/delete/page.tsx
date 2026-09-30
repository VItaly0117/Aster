import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDeleteImpact, loadModuleInCourse } from "@/lib/admin-content-data";
import { DeleteImpact } from "../../../delete-impact";

// Підтвердження видалення модуля — Епік 14.
export const dynamic = "force-dynamic";

export default async function DeleteModulePage({ params }: PageProps<"/admin/courses/[courseId]/content/modules/[moduleId]/delete">) {
  const { courseId, moduleId } = await params;
  let data: { moduleRow: Awaited<ReturnType<typeof loadModuleInCourse>>; impact: Awaited<ReturnType<typeof loadDeleteImpact>> } | null = null;
  try {
    const moduleRow = await loadModuleInCourse(courseId, moduleId);
    data = { moduleRow, impact: await loadDeleteImpact(courseId, { moduleId }) };
  } catch (error) {
    console.error("[admin/content] Не вдалося завантажити модуль:", error);
  }
  if (!data) {
    return (
      <main>
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити модуль. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }
  if (!data.moduleRow) {
    notFound();
  }
  return (
    <main className="max-w-2xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-blue-600 underline">
        ← До структури курсу
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Видалити модуль «{data.moduleRow.title}»?</h1>
      <DeleteImpact
        kind="module"
        courseId={courseId}
        id={moduleId}
        impact={data.impact}
        cascadeNote="Разом із модулем буде видалено всі його уроки, матеріали, практичні завдання та тест."
      />
    </main>
  );
}
