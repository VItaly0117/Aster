import Link from "next/link";
import { buildCourseListHref, parseCourseListParams } from "@/lib/admin-course-list";
import { ADMIN_COURSES_PAGE_SIZE, loadAdminCourses } from "@/lib/admin-courses-data";
import { formatPrice } from "@/lib/format";
import { PublishToggle } from "./course-controls";

// Адмін-панель: курси — Епік 14 (docs/07-task-backlog.md). Пошук, статус і сторінка — у
// GET-параметрах; публікація — Server Action (requireAdmin усередині дії).
export const dynamic = "force-dynamic";

const inputClassName = "rounded border border-neutral-300 px-3 py-2 text-sm";

export default async function AdminCoursesPage({ searchParams }: PageProps<"/admin/courses">) {
  const params = await searchParams;
  const { filters, page } = parseCourseListParams(params);
  const { loaded, courses, window } = await loadAdminCourses(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Курси</h1>
        <Link href="/admin/courses/new" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          + Новий курс
        </Link>
      </div>

      {params.deleted === "1" && (
        <p role="status" className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          Курс видалено.
        </p>
      )}

      <form method="get" action="/admin/courses" role="search" className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Пошук за назвою</span>
          <input type="search" name="q" defaultValue={filters.search ?? ""} className={`${inputClassName} w-64 max-w-full`} />
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Статус</span>
          <select
            name="status"
            defaultValue={filters.published === undefined ? "" : filters.published ? "published" : "draft"}
            className={inputClassName}
          >
            <option value="">Усі</option>
            <option value="published">Опубліковані</option>
            <option value="draft">Чернетки</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-neutral-800 px-4 py-2 text-sm font-medium text-white">
          Знайти
        </button>
        {hasFilters && (
          <Link href="/admin/courses" className="px-2 py-2 text-sm text-blue-600 underline">
            Скинути
          </Link>
        )}
      </form>

      {!loaded && (
        <p role="alert" className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити курси. Спробуйте оновити сторінку пізніше.
        </p>
      )}

      <p className="mt-4 text-sm text-neutral-500">Знайдено: {window.totalItems}</p>

      {courses.length === 0 ? (
        loaded && <p className="mt-3 text-sm text-neutral-500">Курсів не знайдено.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-neutral-200 text-neutral-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Курс</th>
                <th className="py-2 pr-3 font-medium">Категорія</th>
                <th className="py-2 pr-3 font-medium">Викладач</th>
                <th className="py-2 pr-3 font-medium">Ціна</th>
                <th className="py-2 pr-3 font-medium">Статус</th>
                <th className="py-2 pr-3 text-right font-medium">Записів</th>
                <th className="py-2 font-medium">Дії</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b border-neutral-100 align-top">
                  <td className="py-2 pr-3">
                    <Link href={`/admin/courses/${course.id}/edit`} className="font-medium hover:underline">
                      {course.title}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 text-neutral-600">{course.categoryName ?? "—"}</td>
                  <td className="py-2 pr-3 text-neutral-600">{course.instructorName ?? "—"}</td>
                  <td className="py-2 pr-3">
                    {course.isDiscounted && course.discountPrice !== null ? (
                      <>
                        <span>{formatPrice(course.discountPrice)}</span>{" "}
                        <s className="text-neutral-400">{formatPrice(course.price)}</s>
                      </>
                    ) : (
                      formatPrice(course.price)
                    )}
                  </td>
                  <td className="py-2 pr-3">
                    {course.isPublished ? (
                      <span className="text-green-700">Опубліковано</span>
                    ) : (
                      <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-600">Чернетка</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 text-right">{course.enrollmentCount}</td>
                  <td className="py-2">
                    <div className="flex flex-wrap items-start gap-2">
                      <Link href={`/admin/courses/${course.id}/edit`} className="rounded border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100">
                        Редагувати
                      </Link>
                      <Link href={`/admin/courses/${course.id}/content`} className="rounded border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100">
                        Структура
                      </Link>
                      <PublishToggle courseId={course.id} isPublished={course.isPublished} compact />
                      <Link href={`/admin/courses/${course.id}/delete`} className="px-1 py-1.5 text-red-700 underline">
                        Видалити
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {window.totalPages > 1 && (
        <nav aria-label="Сторінки" className="mt-4 flex items-center gap-4 text-sm">
          {window.hasPrev ? (
            <Link className="text-blue-600 underline" href={buildCourseListHref(filters, window.page - 1)}>
              ← Попередня
            </Link>
          ) : (
            <span className="text-neutral-400">← Попередня</span>
          )}
          <span>
            Сторінка {window.page} з {window.totalPages} (по {ADMIN_COURSES_PAGE_SIZE})
          </span>
          {window.hasNext ? (
            <Link className="text-blue-600 underline" href={buildCourseListHref(filters, window.page + 1)}>
              Наступна →
            </Link>
          ) : (
            <span className="text-neutral-400">Наступна →</span>
          )}
        </nav>
      )}
    </main>
  );
}
