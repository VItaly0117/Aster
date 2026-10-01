import Link from "next/link";
import { buildSubmissionListHref, parseSubmissionListParams, SUBMISSION_STATUS_LABELS } from "@/lib/assignment-review";
import { loadSubmissionList } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";
import { SubmissionStatusBadge } from "./status-badge";

// Адмін-панель: відповіді на практичні завдання (ТЗ, розділ 14). Фільтри й сторінка — у
// GET-параметрах; позначка «Перевірено» — на сторінці відповіді (Server Action).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium", timeStyle: "short" });
const inputClassName = "rounded border border-neutral-300 px-3 py-2 text-sm";

export default async function AdminAssignmentsPage({ searchParams }: PageProps<"/admin/assignments">) {
  await requireAdmin();
  const { filters, page } = parseSubmissionListParams(await searchParams);
  const { loaded, submissions, courses, window } = await loadSubmissionList(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <h1 className="text-2xl font-semibold">Практичні завдання</h1>

      <form action="/admin/assignments" method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Курс</span>
          <select name="course" defaultValue={filters.courseId ?? ""} className={inputClassName}>
            <option value="">Усі курси</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Статус</span>
          <select name="status" defaultValue={filters.status ?? ""} className={inputClassName}>
            <option value="">Усі</option>
            <option value="SUBMITTED">{SUBMISSION_STATUS_LABELS.SUBMITTED}</option>
            <option value="REVIEWED">{SUBMISSION_STATUS_LABELS.REVIEWED}</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          Застосувати
        </button>
        {hasFilters && (
          <Link href="/admin/assignments" className="py-2 text-sm text-blue-600 underline">
            Скинути фільтри
          </Link>
        )}
      </form>

      {!loaded ? (
        <p role="alert" className="mt-6 text-sm text-red-700">Не вдалося завантажити відповіді. Спробуйте оновити сторінку.</p>
      ) : submissions.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">{hasFilters ? "За цими фільтрами відповідей немає." : "Студенти ще не надсилали відповідей."}</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <p className="mb-2 text-sm text-neutral-500">Знайдено: {window.totalItems}</p>
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-neutral-200 text-neutral-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Студент</th>
                <th className="py-2 pr-3 font-medium">Курс і урок</th>
                <th className="py-2 pr-3 font-medium">Надіслано</th>
                <th className="py-2 pr-3 font-medium">Статус</th>
                <th className="py-2 font-medium">Дії</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id} className="border-b border-neutral-100 align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{submission.user.firstName} {submission.user.lastName}</p>
                    <p className="text-neutral-500">{submission.user.email}</p>
                  </td>
                  <td className="py-2 pr-3">
                    <p>{submission.assignment.lesson.module.course.title}</p>
                    <p className="text-neutral-500">{submission.assignment.lesson.title}</p>
                  </td>
                  <td className="py-2 pr-3 text-neutral-500">{dateFormatter.format(submission.submittedAt)}</td>
                  <td className="py-2 pr-3"><SubmissionStatusBadge status={submission.status} /></td>
                  <td className="py-2">
                    <Link className="text-blue-600 underline" href={`/admin/assignments/${submission.id}`}>
                      Переглянути
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {window.totalPages > 1 && (
        <nav aria-label="Сторінки відповідей" className="mt-6 flex items-center gap-4 text-sm">
          {window.hasPrev && <Link className="text-blue-600 underline" href={buildSubmissionListHref(filters, window.page - 1)}>← Попередня</Link>}
          <span>Сторінка {window.page} з {window.totalPages}</span>
          {window.hasNext && <Link className="text-blue-600 underline" href={buildSubmissionListHref(filters, window.page + 1)}>Наступна →</Link>}
        </nav>
      )}
    </main>
  );
}
