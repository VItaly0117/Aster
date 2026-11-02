import Link from "next/link";
import { buildSubmissionListHref, parseSubmissionListParams, SUBMISSION_STATUS_LABELS } from "@/lib/assignment-review";
import { loadSubmissionList } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";
import { SubmissionStatusBadge } from "./status-badge";

// Адмін-панель: відповіді на практичні завдання (ТЗ, розділ 14). Фільтри й сторінка — у
// GET-параметрах; позначка «Перевірено» — на сторінці відповіді (Server Action).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const inputClassName = "rounded-control border border-line-strong px-3 py-2 text-sm";

export default async function AdminAssignmentsPage({ searchParams }: PageProps<"/admin/assignments">) {
  await requireAdmin();
  const { filters, page } = parseSubmissionListParams(await searchParams);
  const { loaded, submissions, courses, window } = await loadSubmissionList(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <h1 className="text-2xl font-semibold">Assignments</h1>

      <form action="/admin/assignments" method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Course</span>
          <select name="course" defaultValue={filters.courseId ?? ""} className={inputClassName}>
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Status</span>
          <select name="status" defaultValue={filters.status ?? ""} className={inputClassName}>
            <option value="">All</option>
            <option value="SUBMITTED">{SUBMISSION_STATUS_LABELS.SUBMITTED}</option>
            <option value="REVIEWED">{SUBMISSION_STATUS_LABELS.REVIEWED}</option>
          </select>
        </label>
        <button type="submit" className="rounded-control bg-brand px-4 py-2 text-sm font-medium text-white">
          Apply
        </button>
        {hasFilters && (
          <Link href="/admin/assignments" className="py-2 text-sm text-brand underline">
            Reset filters
          </Link>
        )}
      </form>

      {!loaded ? (
        <p role="alert" className="mt-6 text-sm text-danger">We could not load the answers. Please refresh the page.</p>
      ) : submissions.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{hasFilters ? "No answers match these filters." : "Students have not submitted any answers yet."}</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <p className="mb-2 text-sm text-muted">Found: {window.totalItems}</p>
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="py-2 pr-3 font-medium">Student</th>
                <th className="py-2 pr-3 font-medium">Course and lesson</th>
                <th className="py-2 pr-3 font-medium">Submitted</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id} className="border-b border-line-soft align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{submission.user.firstName} {submission.user.lastName}</p>
                    <p className="text-muted">{submission.user.email}</p>
                  </td>
                  <td className="py-2 pr-3">
                    <p>{submission.assignment.lesson.module.course.title}</p>
                    <p className="text-muted">{submission.assignment.lesson.title}</p>
                  </td>
                  <td className="py-2 pr-3 text-muted">{dateFormatter.format(submission.submittedAt)}</td>
                  <td className="py-2 pr-3"><SubmissionStatusBadge status={submission.status} /></td>
                  <td className="py-2">
                    <Link className="text-brand underline" href={`/admin/assignments/${submission.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {window.totalPages > 1 && (
        <nav aria-label="Answer pages" className="mt-6 flex items-center gap-4 text-sm">
          {window.hasPrev && <Link className="text-brand underline" href={buildSubmissionListHref(filters, window.page - 1)}>← Previous</Link>}
          <span>Page {window.page} of {window.totalPages}</span>
          {window.hasNext && <Link className="text-brand underline" href={buildSubmissionListHref(filters, window.page + 1)}>Next →</Link>}
        </nav>
      )}
    </main>
  );
}
