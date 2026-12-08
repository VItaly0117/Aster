import Link from "next/link";
import { notFound } from "next/navigation";
import { loadDeleteImpact, loadModuleInCourse } from "@/lib/admin-content-data";
import { DeleteImpact } from "../../../delete-impact";
import { alertClassName } from "@/lib/ui-variants";

// Підтвердження видалення модуля — Епік 14.
export const dynamic = "force-dynamic";

export default async function DeleteModulePage({ params }: PageProps<"/admin/courses/[courseId]/content/modules/[moduleId]/delete">) {
  const { courseId, moduleId } = await params;
  let data: { moduleRow: Awaited<ReturnType<typeof loadModuleInCourse>>; impact: Awaited<ReturnType<typeof loadDeleteImpact>> } | null = null;
  try {
    const moduleRow = await loadModuleInCourse(courseId, moduleId);
    data = { moduleRow, impact: await loadDeleteImpact(courseId, { moduleId }) };
  } catch (error) {
    console.error("[admin/content] Failed to load the module:", error);
  }
  if (!data) {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the module. Please refresh the page later.
        </p>
      </main>
    );
  }
  if (!data.moduleRow) {
    notFound();
  }
  return (
    <main className="max-w-2xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to course structure
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">Delete module “{data.moduleRow.title}”?</h1>
      <DeleteImpact
        kind="module"
        courseId={courseId}
        id={moduleId}
        impact={data.impact}
        cascadeNote="Deleting the module also deletes all of its lessons, materials, assignments and its test."
      />
    </main>
  );
}
