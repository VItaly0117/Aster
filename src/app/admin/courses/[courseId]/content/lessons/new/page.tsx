import Link from "next/link";
import { notFound } from "next/navigation";
import { loadModuleInCourse } from "@/lib/admin-content-data";
import { LessonForm } from "../../content-forms";
import { alertClassName } from "@/lib/ui-variants";

// Новий урок у модулі — Епік 14. moduleId з URL перевіряємо на належність курсу (IDOR).
export const dynamic = "force-dynamic";

export default async function NewLessonPage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/content/lessons/new">) {
  const { courseId } = await params;
  const { moduleId } = await searchParams;
  const moduleIdValue = typeof moduleId === "string" ? moduleId : "";
  let moduleRow: Awaited<ReturnType<typeof loadModuleInCourse>> = null;
  try {
    moduleRow = moduleIdValue ? await loadModuleInCourse(courseId, moduleIdValue) : null;
  } catch (error) {
    console.error("[admin/content] Failed to load the module:", error);
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the module. Please refresh the page later.
        </p>
      </main>
    );
  }
  if (!moduleRow) {
    notFound();
  }

  return (
    <main className="max-w-3xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to course structure
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">New lesson</h1>
      <p className="mt-1 text-sm text-muted">
        {moduleRow.course.title} → {moduleRow.title}
      </p>
      <div className="mt-6">
        <LessonForm courseId={courseId} moduleId={moduleRow.id} />
      </div>
    </main>
  );
}
