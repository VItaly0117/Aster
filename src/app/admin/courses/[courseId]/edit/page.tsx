import Link from "next/link";
import { notFound } from "next/navigation";
import { loadCourseForEdit, loadCourseFormOptions } from "@/lib/admin-courses-data";
import { PublishToggle } from "../../course-controls";
import { CourseForm } from "../../course-form";
import { alertClassName, cx } from "@/lib/ui-variants";

// Редагування курсу — Епік 14: дані курсу, публікація, перехід до видалення.
export const dynamic = "force-dynamic";

async function loadPageData(courseId: string) {
  try {
    const [course, options] = await Promise.all([loadCourseForEdit(courseId), loadCourseFormOptions()]);
    return { type: "ok" as const, course, options };
  } catch (error) {
    console.error("[admin/courses/edit] Failed to load the course:", error);
    return { type: "error" as const };
  }
}

export default async function EditCoursePage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/edit">) {
  const { courseId } = await params;
  const { created } = await searchParams;
  const data = await loadPageData(courseId);

  if (data.type === "error") {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the course. Please refresh the page later.
        </p>
      </main>
    );
  }
  const { course, options } = data;
  if (!course) {
    notFound();
  }

  return (
    <main className="max-w-3xl">
      <Link href="/admin/courses" className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to courses
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] leading-[1.15] text-foreground">{course.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {course.isPublished ? "Published" : "Draft"} · Modules: {course._count.modules} · Enrollments:{" "}
            {course._count.enrollments}
            {" · "}
            <Link href={`/admin/courses/${course.id}/content`} className="text-brand font-semibold hover:text-brand-strong">
              Course structure (modules and lessons)
            </Link>
            {course.isPublished && (
              <>
                {" · "}
                <Link href={`/courses/${course.id}`} className="text-brand font-semibold hover:text-brand-strong">
                  Course page
                </Link>
              </>
            )}
          </p>
        </div>
        <PublishToggle courseId={course.id} isPublished={course.isPublished} />
      </div>

      {created === "1" && (
        <p role="status" className={cx(alertClassName("success"), "mt-4")}>
          The course was created as a draft. Add modules and lessons, then publish it.
        </p>
      )}

      <div className="mt-6 rounded-card bg-surface p-6 shadow-card lg:p-8">
        <CourseForm
          course={{ ...course, level: course.level }}
          categories={options.categories}
          instructors={options.instructors}
        />
      </div>

      <section className="mt-8 rounded-card border border-danger-line bg-surface p-6">
        <h2 className="font-display text-2xl text-danger">Danger zone</h2>
        <Link href={`/admin/courses/${course.id}/delete`} className="mt-2 inline-block text-sm text-danger font-semibold hover:underline">
          Delete course…
        </Link>
      </section>
    </main>
  );
}
