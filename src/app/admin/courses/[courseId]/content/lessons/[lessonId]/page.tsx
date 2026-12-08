import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadLessonForEdit } from "@/lib/admin-content-data";
import { loadLessonAssignments } from "@/lib/admin-tests-data";
import { deleteMaterialAction } from "../../actions";
import { AddMaterialForm, LessonForm } from "../../content-forms";
import { deleteAssignmentAction } from "../../test-actions";
import { AssignmentForm } from "../../test-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

// Редагування уроку та його матеріалів — Епік 14. Урок шукається лише всередині courseId.
export const dynamic = "force-dynamic";

export default async function EditLessonPage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/content/lessons/[lessonId]">) {
  const { courseId, lessonId } = await params;
  const { created } = await searchParams;
  let lesson: Awaited<ReturnType<typeof loadLessonForEdit>> = null;
  let assignments: Awaited<ReturnType<typeof loadLessonAssignments>> = [];
  try {
    [lesson, assignments] = await Promise.all([loadLessonForEdit(courseId, lessonId), loadLessonAssignments(courseId, lessonId)]);
  } catch (error) {
    console.error("[admin/content] Failed to load the lesson:", error);
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the lesson. Please refresh the page later.
        </p>
      </main>
    );
  }
  if (!lesson) {
    notFound();
  }

  return (
    <main className="max-w-3xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to course structure
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">{lesson.title}</h1>
      <p className="mt-1 text-sm text-muted">
        {lesson.module.course.title} → {lesson.module.title} ·{" "}
        <Link href={`/courses/${courseId}/lessons/${lesson.id}`} className="text-brand font-semibold hover:text-brand-strong">
          Preview as student
        </Link>
      </p>
      {created === "1" && (
        <p role="status" className={cx(alertClassName("success"), "mt-4")}>
          Lesson created.
        </p>
      )}

      <div className="mt-6">
        <LessonForm courseId={courseId} lesson={lesson} />
      </div>

      <section className="mt-10 border-t border-line pt-6">
        <h2 className="font-display text-2xl text-foreground">Additional materials</h2>
        {lesson.materials.length === 0 ? (
          <p className="mt-2 text-sm text-muted">There are no materials yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line-soft text-sm">
            {lesson.materials.map((material) => (
              <li key={material.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <a href={material.fileUrl} target="_blank" rel="noopener noreferrer" className="text-brand font-semibold hover:text-brand-strong">
                    {material.title}
                  </a>
                  {material.fileType && <span className="ml-1 text-xs text-muted">({material.fileType})</span>}
                </span>
                <ActionButton
                  action={deleteMaterialAction}
                  fields={{ courseId, lessonId: lesson.id, materialId: material.id }}
                  label="Delete"
                  className="text-xs text-danger font-semibold hover:underline"
                />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <AddMaterialForm courseId={courseId} lessonId={lesson.id} />
        </div>
      </section>

      <section className="mt-10 border-t border-line pt-6">
        <h2 className="font-display text-2xl text-foreground">Assignments</h2>
        {assignments.length === 0 && <p className="mt-2 text-sm text-muted">This lesson has no assignments.</p>}
        <ul className="mt-3 space-y-4">
          {assignments.map((assignment) => (
            <li key={assignment.id} className="rounded-card bg-surface shadow-card p-3">
              <AssignmentForm courseId={courseId} lessonId={lesson.id} assignment={assignment} />
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>Student answers: {assignment._count.submissions}</span>
                <ActionButton
                  action={deleteAssignmentAction}
                  fields={{ courseId, assignmentId: assignment.id }}
                  label="Delete assignment"
                  className="text-danger font-semibold hover:underline"
                />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <AssignmentForm courseId={courseId} lessonId={lesson.id} />
        </div>
      </section>

      <section className="mt-10 border-t border-line pt-6">
        <Link href={`/admin/courses/${courseId}/content/lessons/${lesson.id}/delete`} className="text-sm text-danger font-semibold hover:underline">
          Delete lesson…
        </Link>
      </section>
    </main>
  );
}
