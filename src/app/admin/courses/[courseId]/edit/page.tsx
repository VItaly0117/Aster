import Link from "next/link";
import { notFound } from "next/navigation";
import { loadCourseForEdit, loadCourseFormOptions } from "@/lib/admin-courses-data";
import { PublishToggle } from "../../course-controls";
import { CourseForm } from "../../course-form";

// Редагування курсу — Епік 14: дані курсу, публікація, перехід до видалення.
export const dynamic = "force-dynamic";

async function loadPageData(courseId: string) {
  try {
    const [course, options] = await Promise.all([loadCourseForEdit(courseId), loadCourseFormOptions()]);
    return { type: "ok" as const, course, options };
  } catch (error) {
    console.error("[admin/courses/edit] Не вдалося завантажити курс:", error);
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
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити курс. Спробуйте оновити сторінку пізніше.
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
      <Link href="/admin/courses" className="text-sm text-blue-600 underline">
        ← До курсів
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{course.title}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {course.isPublished ? "Опубліковано" : "Чернетка"} · модулів: {course._count.modules} · записів:{" "}
            {course._count.enrollments}
            {" · "}
            <Link href={`/admin/courses/${course.id}/content`} className="text-blue-600 underline">
              Структура курсу (модулі й уроки)
            </Link>
            {course.isPublished && (
              <>
                {" · "}
                <Link href={`/courses/${course.id}`} className="text-blue-600 underline">
                  Сторінка курсу
                </Link>
              </>
            )}
          </p>
        </div>
        <PublishToggle courseId={course.id} isPublished={course.isPublished} />
      </div>

      {created === "1" && (
        <p role="status" className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          Курс створено як чернетку. Додайте модулі та уроки, потім опублікуйте.
        </p>
      )}

      <div className="mt-6">
        <CourseForm
          course={{ ...course, level: course.level }}
          categories={options.categories}
          instructors={options.instructors}
        />
      </div>

      <section className="mt-10 border-t border-neutral-200 pt-6">
        <h2 className="text-lg font-semibold text-red-700">Небезпечна зона</h2>
        <Link href={`/admin/courses/${course.id}/delete`} className="mt-2 inline-block text-sm text-red-700 underline">
          Видалити курс…
        </Link>
      </section>
    </main>
  );
}
