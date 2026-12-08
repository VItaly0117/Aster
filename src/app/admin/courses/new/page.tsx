import Link from "next/link";
import { loadCourseFormOptions } from "@/lib/admin-courses-data";
import { CourseForm, EMPTY_COURSE } from "../course-form";
import { alertClassName, cx } from "@/lib/ui-variants";

// Створення курсу — Епік 14. Новий курс — чернетка; публікація після додавання уроків.
export const dynamic = "force-dynamic";

export default async function NewCoursePage() {
  let options: Awaited<ReturnType<typeof loadCourseFormOptions>> | null = null;
  try {
    options = await loadCourseFormOptions();
  } catch (error) {
    console.error("[admin/courses/new] Failed to load categories and instructors:", error);
  }

  return (
    <main className="max-w-3xl">
      <Link href="/admin/courses" className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to courses
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">New course</h1>
      {options ? (
        <div className="mt-6 rounded-card bg-surface p-6 shadow-card lg:p-8">
          <CourseForm course={EMPTY_COURSE} categories={options.categories} instructors={options.instructors} />
        </div>
      ) : (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load categories and instructors. Please refresh the page later.
        </p>
      )}
    </main>
  );
}
