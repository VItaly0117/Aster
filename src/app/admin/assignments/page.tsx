import Link from "next/link";
import { buildSubmissionListHref, parseSubmissionListParams, SUBMISSION_STATUS_LABELS } from "@/lib/assignment-review";
import { loadSubmissionList } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";
import { SubmissionStatusBadge } from "./status-badge";
import { ADMIN_BUTTON, ADMIN_INPUT } from "@/lib/admin-styles";
import { Pagination } from "@/components/ui/pagination";

// Адмін-панель: відповіді на практичні завдання (ТЗ, розділ 14). Фільтри й сторінка — у
// GET-параметрах; позначка «Перевірено» — на сторінці відповіді (Server Action).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const inputClassName = ADMIN_INPUT;

export default async function AdminAssignmentsPage({ searchParams }: PageProps<"/admin/assignments">) {
  await requireAdmin();
  const { filters, page } = parseSubmissionListParams(await searchParams);
  const { loaded, submissions, courses, window } = await loadSubmissionList(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <h1 className="font-display text-[32px] leading-[1.15] text-foreground">Assignments</h1>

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
        <button type="submit" className={ADMIN_BUTTON}>
          Apply
        </button>
        {hasFilters && (
          <Link href="/admin/assignments" className="py-2 text-sm text-brand font-semibold hover:text-brand-strong">
            Reset filters
          </Link>
        )}
      </form>

      {!loaded ? (
        <p role="alert" className="mt-6 text-sm text-danger">We could not load the answers. Please refresh the page.</p>
      ) : submissions.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{hasFilters ? "No answers match these filters." : "Students have not submitted any answers yet."}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-card bg-surface shadow-card">
          <p className="mb-2 text-sm text-muted">Found: {window.totalItems}</p>
          <table className="w-full min-w-[40rem] text-left text-sm [&_td:first-child]:min-w-[14rem] [&_td:not(:first-child)]:whitespace-nowrap [&_th]:whitespace-nowrap">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-strong">
              <tr>
                <th className="px-3 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 font-semibold">Course and lesson</th>
                <th className="px-3 py-3 font-semibold">Submitted</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id} className="border-b border-line-soft align-top last:border-0">
                  <td className="px-3 py-3">
                    <p className="font-medium">{submission.user.firstName} {submission.user.lastName}</p>
                    <p className="text-muted">{submission.user.email}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p>{submission.assignment.lesson.module.course.title}</p>
                    <p className="text-muted">{submission.assignment.lesson.title}</p>
                  </td>
                  <td className="px-3 py-3 text-muted">{dateFormatter.format(submission.submittedAt)}</td>
                  <td className="px-3 py-3"><SubmissionStatusBadge status={submission.status} /></td>
                  <td className="px-3 py-3">
                    <Link className="text-brand font-semibold hover:text-brand-strong" href={`/admin/assignments/${submission.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination buildHref={(p) => buildSubmissionListHref(filters, p)} label="Answer pages" page={window.page} totalPages={window.totalPages} className="mt-6" />
    </main>
  );
}
