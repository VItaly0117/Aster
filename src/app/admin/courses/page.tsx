import Link from "next/link";
import { buildCourseListHref, parseCourseListParams } from "@/lib/admin-course-list";
import { loadAdminCourses } from "@/lib/admin-courses-data";
import { formatPrice } from "@/lib/format";
import { PublishToggle } from "./course-controls";
import { alertClassName, cx } from "@/lib/ui-variants";
import { ADMIN_BUTTON, ADMIN_BUTTON_SM, ADMIN_INPUT } from "@/lib/admin-styles";
import { Pagination } from "@/components/ui/pagination";

// Адмін-панель: курси — Епік 14 (docs/07-task-backlog.md). Пошук, статус і сторінка — у
// GET-параметрах; публікація — Server Action (requireAdmin усередині дії).
export const dynamic = "force-dynamic";

const inputClassName = ADMIN_INPUT;

export default async function AdminCoursesPage({ searchParams }: PageProps<"/admin/courses">) {
  const params = await searchParams;
  const { filters, page } = parseCourseListParams(params);
  const { loaded, courses, window } = await loadAdminCourses(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-[32px] leading-[1.15] text-foreground">Courses</h1>
        <Link href="/admin/courses/new" className={ADMIN_BUTTON}>
          + New course
        </Link>
      </div>

      {params.deleted === "1" && (
        <p role="status" className={cx(alertClassName("success"), "mt-4")}>
          Course deleted.
        </p>
      )}

      <form method="get" action="/admin/courses" role="search" className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Search by title</span>
          <input type="search" name="q" defaultValue={filters.search ?? ""} className={`${inputClassName} w-64 max-w-full`} />
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Status</span>
          <select
            name="status"
            defaultValue={filters.published === undefined ? "" : filters.published ? "published" : "draft"}
            className={inputClassName}
          >
            <option value="">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </label>
        <button type="submit" className={ADMIN_BUTTON}>
          Search
        </button>
        {hasFilters && (
          <Link href="/admin/courses" className="px-2 py-2 text-sm text-brand font-semibold hover:text-brand-strong">
            Reset
          </Link>
        )}
      </form>

      {!loaded && (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load the courses. Please refresh the page later.
        </p>
      )}

      <p className="mt-4 text-sm text-muted">Found: {window.totalItems}</p>

      {courses.length === 0 ? (
        loaded && <p className="mt-3 text-sm text-muted">No courses found.</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-card bg-surface shadow-card">
          <table className="w-full min-w-[48rem] text-left text-sm [&_td:first-child]:min-w-[14rem] [&_td:not(:first-child)]:whitespace-nowrap [&_th]:whitespace-nowrap">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-strong">
              <tr>
                <th className="px-3 py-3 font-semibold">Course</th>
                <th className="px-3 py-3 font-semibold">Category</th>
                <th className="px-3 py-3 font-semibold">Instructor</th>
                <th className="px-3 py-3 font-semibold">Price</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 text-right font-semibold">Enrollments</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b border-line-soft align-top last:border-0">
                  <td className="px-3 py-3">
                    <Link href={`/admin/courses/${course.id}/edit`} className="font-medium hover:underline">
                      {course.title}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-muted-strong">{course.categoryName ?? "—"}</td>
                  <td className="px-3 py-3 text-muted-strong">{course.instructorName ?? "—"}</td>
                  <td className="px-3 py-3">
                    {course.isDiscounted && course.discountPrice !== null ? (
                      <>
                        <span>{formatPrice(course.discountPrice)}</span>{" "}
                        <s className="text-muted">{formatPrice(course.price)}</s>
                      </>
                    ) : (
                      formatPrice(course.price)
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {course.isPublished ? (
                      <span className="text-success">Published</span>
                    ) : (
                      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-muted-strong">Draft</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right">{course.enrollmentCount}</td>
                  <td className="px-3 py-3">
                    <div className="flex flex-nowrap items-center gap-1.5">
                      <Link href={`/admin/courses/${course.id}/edit`} className={ADMIN_BUTTON_SM}>
                        Edit
                      </Link>
                      <Link href={`/admin/courses/${course.id}/content`} className={ADMIN_BUTTON_SM}>
                        Structure
                      </Link>
                      <PublishToggle courseId={course.id} isPublished={course.isPublished} compact />
                      <Link href={`/admin/courses/${course.id}/delete`} className="px-1 py-1.5 text-danger font-semibold hover:underline">
                        Delete
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination buildHref={(p) => buildCourseListHref(filters, p)} label="Pages" page={window.page} totalPages={window.totalPages} className="mt-6" />
    </main>
  );
}
