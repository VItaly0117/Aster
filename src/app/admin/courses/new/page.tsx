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
    console.error("[admin/courses/new] Не вдалося завантажити довідники:", error);
  }

  return (
    <main className="max-w-3xl">
      <Link href="/admin/courses" className="text-sm text-brand underline">
        ← До курсів
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Новий курс</h1>
      {options ? (
        <div className="mt-6">
          <CourseForm course={EMPTY_COURSE} categories={options.categories} instructors={options.instructors} />
        </div>
      ) : (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          Не вдалося завантажити категорії та викладачів. Спробуйте оновити сторінку пізніше.
        </p>
      )}
    </main>
  );
}
