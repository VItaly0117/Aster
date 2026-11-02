import Link from "next/link";
import { loadAdminDashboardStats, TOP_COURSES_LIMIT } from "@/lib/admin-stats-data";
import { alertClassName, cx } from "@/lib/ui-variants";

// Дашборд адміністратора — Епік 15 (docs/07-task-backlog.md): лічильники, топ курсів за
// записами, останні реєстрації. Доступ — admin/layout.tsx (requireAdmin).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const numberFormatter = new Intl.NumberFormat("en-GB");

export default async function AdminDashboardPage() {
  const stats = await loadAdminDashboardStats();

  if (!stats) {
    return (
      <main>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load the statistics. Please refresh the page later.
        </p>
      </main>
    );
  }

  const cards = [
    { label: "Users", value: stats.users, href: "/admin/users" },
    { label: "Students", value: stats.students, href: "/admin/users?role=STUDENT" },
    { label: "Published courses", value: stats.publishedCourses, href: "/admin/courses" },
    { label: "Draft courses", value: stats.draftCourses, href: "/admin/courses" },
    { label: "Course enrollments", value: stats.enrollments },
    { label: "Completed courses", value: stats.completedEnrollments },
    { label: "Certificates issued", value: stats.certificates },
  ];

  return (
    <main>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <a className="text-sm text-brand underline" href="/api/admin/certificates/export" download>
          Export certificates (CSV)
        </a>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label} className="rounded-control border border-line p-4">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold">
              {card.href ? (
                <Link href={card.href} className="hover:underline">
                  {numberFormatter.format(card.value)}
                </Link>
              ) : (
                numberFormatter.format(card.value)
              )}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold">Top {TOP_COURSES_LIMIT} courses by enrollments</h2>
          {stats.topCourses.length === 0 ? (
            <p className="mt-3 text-sm text-muted">There are no course enrollments yet.</p>
          ) : (
            <table className="mt-3 w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-2 pr-2 font-medium">#</th>
                  <th className="py-2 pr-2 font-medium">Course</th>
                  <th className="py-2 text-right font-medium">Enrollments</th>
                </tr>
              </thead>
              <tbody>
                {stats.topCourses.map((course, index) => (
                  <tr key={course.courseId} className="border-b border-line-soft">
                    <td className="py-2 pr-2 text-muted">{index + 1}</td>
                    <td className="py-2 pr-2">
                      <Link className="hover:underline" href={`/courses/${course.courseId}`}>
                        {course.title}
                      </Link>
                    </td>
                    <td className="py-2 text-right">{numberFormatter.format(course.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Recent sign-ups</h2>
          {stats.recentUsers.length === 0 ? (
            <p className="mt-3 text-sm text-muted">There are no users yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line-soft text-sm">
              {stats.recentUsers.map((user) => (
                <li key={user.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                  <span>
                    <span className="font-medium">
                      {user.firstName} {user.lastName}
                    </span>{" "}
                    <span className="text-muted">{user.email}</span>
                    {user.role === "ADMIN" && (
                      <span className="ml-2 rounded-control bg-neutral-900 px-1.5 py-0.5 text-xs text-white">admin</span>
                    )}
                  </span>
                  <time className="text-muted" dateTime={user.createdAt.toISOString()}>
                    {dateFormatter.format(user.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
