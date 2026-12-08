import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadCourseContent, type CourseContent } from "@/lib/admin-content-data";
import { moveLessonAction, moveModuleAction } from "./actions";
import { AddModuleForm, RenameModuleForm } from "./content-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

// Структура курсу — Епік 14, частина 2: модулі й уроки вкладеним списком, порядок кнопками
// «вгору/вниз», додавання/перейменування, посилання на редагування й видалення.
export const dynamic = "force-dynamic";

const TYPE_LABELS = { TEXT: "Text", VIDEO: "Video", PRESENTATION: "Presentation" } as const;
const moveButtonClassName =
  "rounded-control border border-line-strong px-2 py-0.5 text-xs hover:bg-surface-muted disabled:opacity-40";

async function load(courseId: string): Promise<{ type: "ok"; course: CourseContent | null } | { type: "error" }> {
  try {
    return { type: "ok", course: await loadCourseContent(courseId) };
  } catch (error) {
    console.error("[admin/content] Failed to load the course structure:", error);
    return { type: "error" };
  }
}

export default async function CourseContentPage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/content">) {
  const { courseId } = await params;
  const { deleted } = await searchParams;
  const data = await load(courseId);
  if (data.type === "error") {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the course structure. Please refresh the page later.
        </p>
      </main>
    );
  }
  const course = data.course;
  if (!course) {
    notFound();
  }
  const base = `/admin/courses/${course.id}/content`;

  return (
    <main className="max-w-4xl">
      <Link href={`/admin/courses/${course.id}/edit`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to course
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">Structure: {course.title}</h1>
      <p className="mt-1 text-sm text-muted">{course.isPublished ? "Published" : "Draft"}</p>

      {deleted && (
        <p role="status" className={cx(alertClassName("success"), "mt-4")}>
          {deleted === "module" ? "Module deleted." : deleted === "test" ? "Test deleted." : "Lesson deleted."}
        </p>
      )}

      {course.modules.length === 0 ? (
        <p className="mt-6 text-sm text-muted">There are no modules yet. Add the first one.</p>
      ) : (
        <ol className="mt-6 space-y-4">
          {course.modules.map((module, moduleIndex) => (
            <li key={module.id} className="rounded-card bg-surface shadow-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="pt-1.5 text-sm text-muted">{moduleIndex + 1}.</span>
                  <RenameModuleForm courseId={course.id} moduleId={module.id} title={module.title} />
                </div>
                <div className="flex flex-wrap items-start gap-1">
                  {moduleIndex > 0 && (
                    <ActionButton action={moveModuleAction} fields={{ courseId: course.id, moduleId: module.id, direction: "up" }} label="↑" ariaLabel={`Move module “${module.title}” up`} className={moveButtonClassName} />
                  )}
                  {moduleIndex < course.modules.length - 1 && (
                    <ActionButton action={moveModuleAction} fields={{ courseId: course.id, moduleId: module.id, direction: "down" }} label="↓" ariaLabel={`Move module “${module.title}” down`} className={moveButtonClassName} />
                  )}
                  <Link href={`${base}/modules/${module.id}/delete`} className="px-2 text-xs text-danger font-semibold hover:underline">
                    Delete module
                  </Link>
                </div>
              </div>

              <p className="mt-2 text-xs text-muted">
                {module.test ? `✓ Has a test (${module.test._count.questions} questions)` : "No test"}
                {" · "}
                <Link href={`${base}/modules/${module.id}/test`} className="text-brand font-semibold hover:text-brand-strong">
                  {module.test ? "Edit test" : "Create test"}
                </Link>
              </p>

              {module.lessons.length === 0 ? (
                <p className="mt-3 text-sm text-muted">There are no lessons yet.</p>
              ) : (
                <ol className="mt-3 divide-y divide-line-soft border-t border-line-soft">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span>
                        <span className="text-muted">
                          {moduleIndex + 1}.{lessonIndex + 1}
                        </span>{" "}
                        <Link href={`${base}/lessons/${lesson.id}`} className="font-medium hover:underline">
                          {lesson.title}
                        </Link>{" "}
                        <span className="text-xs text-muted">
                          · {TYPE_LABELS[lesson.contentType]}
                          {lesson._count.materials > 0 && ` · Materials: ${lesson._count.materials}`}
                          {lesson._count.assignments > 0 && " · ✓ has an assignment"}
                          {lesson._count.lessonCompletions > 0 && ` · Completed by: ${lesson._count.lessonCompletions}`}
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        {lessonIndex > 0 && (
                          <ActionButton action={moveLessonAction} fields={{ courseId: course.id, lessonId: lesson.id, direction: "up" }} label="↑" ariaLabel={`Move lesson “${lesson.title}” up`} className={moveButtonClassName} />
                        )}
                        {lessonIndex < module.lessons.length - 1 && (
                          <ActionButton action={moveLessonAction} fields={{ courseId: course.id, lessonId: lesson.id, direction: "down" }} label="↓" ariaLabel={`Move lesson “${lesson.title}” down`} className={moveButtonClassName} />
                        )}
                        <Link href={`${base}/lessons/${lesson.id}`} className="px-2 text-xs text-brand font-semibold hover:text-brand-strong">
                          Edit
                        </Link>
                        <Link href={`${base}/lessons/${lesson.id}/delete`} className="px-2 text-xs text-danger font-semibold hover:underline">
                          Delete
                        </Link>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <Link href={`${base}/lessons/new?moduleId=${module.id}`} className="mt-3 inline-block text-sm text-brand font-semibold hover:text-brand-strong">
                + Add lesson
              </Link>
            </li>
          ))}
        </ol>
      )}

      <section className="mt-8">
        <AddModuleForm courseId={course.id} />
      </section>
    </main>
  );
}
