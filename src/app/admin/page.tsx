import Link from "next/link";
import { loadAdminDashboardStats, TOP_COURSES_LIMIT } from "@/lib/admin-stats-data";

// Дашборд адміністратора — Епік 15 (docs/07-task-backlog.md): лічильники, топ курсів за
// записами, останні реєстрації. Доступ — admin/layout.tsx (requireAdmin).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium", timeStyle: "short" });
const numberFormatter = new Intl.NumberFormat("uk-UA");

export default async function AdminDashboardPage() {
  const stats = await loadAdminDashboardStats();

  if (!stats) {
    return (
      <main>
        <h1 className="text-2xl font-semibold">Дашборд</h1>
        <p role="alert" className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити статистику. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }

  const cards = [
    { label: "Користувачів", value: stats.users, href: "/admin/users" },
    { label: "Студентів", value: stats.students, href: "/admin/users?role=STUDENT" },
    { label: "Опубліковано курсів", value: stats.publishedCourses, href: "/admin/courses" },
    { label: "Чернеток курсів", value: stats.draftCourses, href: "/admin/courses" },
    { label: "Записів на курси", value: stats.enrollments },
    { label: "Завершених курсів", value: stats.completedEnrollments },
    { label: "Виданих сертифікатів", value: stats.certificates },
  ];

  return (
    <main>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold">Дашборд</h1>
        <a className="text-sm text-blue-600 underline" href="/api/admin/certificates/export" download>
          Експорт сертифікатів (CSV)
        </a>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label} className="rounded border border-neutral-200 p-4">
            <p className="text-sm text-neutral-500">{card.label}</p>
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
          <h2 className="text-lg font-semibold">Топ-{TOP_COURSES_LIMIT} курсів за записами</h2>
          {stats.topCourses.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">Записів на курси ще немає.</p>
          ) : (
            <table className="mt-3 w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-neutral-500">
                <tr>
                  <th className="py-2 pr-2 font-medium">#</th>
                  <th className="py-2 pr-2 font-medium">Курс</th>
                  <th className="py-2 text-right font-medium">Записів</th>
                </tr>
              </thead>
              <tbody>
                {stats.topCourses.map((course, index) => (
                  <tr key={course.courseId} className="border-b border-neutral-100">
                    <td className="py-2 pr-2 text-neutral-500">{index + 1}</td>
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
          <h2 className="text-lg font-semibold">Останні реєстрації</h2>
          {stats.recentUsers.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">Користувачів ще немає.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {stats.recentUsers.map((user) => (
                <li key={user.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                  <span>
                    <span className="font-medium">
                      {user.firstName} {user.lastName}
                    </span>{" "}
                    <span className="text-neutral-500">{user.email}</span>
                    {user.role === "ADMIN" && (
                      <span className="ml-2 rounded bg-neutral-900 px-1.5 py-0.5 text-xs text-white">адмін</span>
                    )}
                  </span>
                  <time className="text-neutral-500" dateTime={user.createdAt.toISOString()}>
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
