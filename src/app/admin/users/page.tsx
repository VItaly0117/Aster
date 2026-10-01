import Link from "next/link";
import { buildUserExportHref } from "@/lib/admin-export";
import { ADMIN_USERS_PAGE_SIZE, loadAdminUsers } from "@/lib/admin-users-data";
import { requireAdmin } from "@/lib/auth-guards";
import { buildUserListHref, parseUserListParams } from "@/lib/users";
import { UserRowActions } from "./user-row-actions";

// Адмін-панель: користувачі — Епік 13 (docs/07-task-backlog.md). Пошук, фільтри та сторінка
// — у GET-параметрах (посилання можна скопіювати), зміни — Server Action updateAdminUser.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium" });

const inputClassName = "rounded border border-neutral-300 px-3 py-2 text-sm";

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  // Layout уже перевірив доступ; тут потрібен id поточного адміна (cache() — без зайвого запиту).
  const admin = await requireAdmin();
  const { filters, page } = parseUserListParams(await searchParams);
  const { loaded, users, window } = await loadAdminUsers(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <h1 className="text-2xl font-semibold">Користувачі</h1>

      <form method="get" action="/admin/users" className="mt-4 flex flex-wrap items-end gap-2" role="search">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Пошук (ім&apos;я або email)</span>
          <input type="search" name="q" defaultValue={filters.search ?? ""} className={`${inputClassName} w-64 max-w-full`} />
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Роль</span>
          <select name="role" defaultValue={filters.role ?? ""} className={inputClassName}>
            <option value="">Усі</option>
            <option value="STUDENT">Студенти</option>
            <option value="ADMIN">Адміністратори</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-neutral-600">Статус</span>
          <select
            name="status"
            defaultValue={filters.blocked === undefined ? "" : filters.blocked ? "blocked" : "active"}
            className={inputClassName}
          >
            <option value="">Усі</option>
            <option value="active">Активні</option>
            <option value="blocked">Заблоковані</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
          Знайти
        </button>
        {hasFilters && (
          <Link href="/admin/users" className="px-2 py-2 text-sm text-blue-600 underline">
            Скинути
          </Link>
        )}
      </form>

      {!loaded && (
        <p role="alert" className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити користувачів. Спробуйте оновити сторінку пізніше.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-neutral-500">Знайдено: {window.totalItems}</p>
        {/* Звичайне посилання, не Link: файл із route handler, без клієнтської навігації й prefetch. */}
        <a className="text-blue-600 underline" href={buildUserExportHref(filters)} download>
          Експорт у CSV{hasFilters ? " (з фільтрами)" : ""}
        </a>
      </div>

      {users.length === 0 ? (
        loaded && <p className="mt-3 text-sm text-neutral-500">Нікого не знайдено.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-neutral-200 text-neutral-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Користувач</th>
                <th className="py-2 pr-3 font-medium">Роль</th>
                <th className="py-2 pr-3 font-medium">Статус</th>
                <th className="py-2 pr-3 font-medium">Зареєстровано</th>
                <th className="py-2 font-medium">Дії</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-neutral-100 align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">
                      <Link className="text-blue-600 underline" href={`/admin/users/${user.id}`}>
                        {user.firstName} {user.lastName}
                      </Link>
                      {user.id === admin.id && <span className="ml-1 text-xs text-neutral-500">(ви)</span>}
                    </p>
                    <p className="text-neutral-500">{user.email}</p>
                  </td>
                  <td className="py-2 pr-3">{user.role === "ADMIN" ? "Адміністратор" : "Студент"}</td>
                  <td className="py-2 pr-3">
                    {user.isBlocked ? (
                      <span className="rounded bg-red-50 px-1.5 py-0.5 text-red-700">Заблокований</span>
                    ) : (
                      <span className="text-green-700">Активний</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 text-neutral-500">{dateFormatter.format(user.createdAt)}</td>
                  <td className="py-2">
                    <UserRowActions
                      userId={user.id}
                      role={user.role}
                      isBlocked={user.isBlocked}
                      isSelf={user.id === admin.id}
                    />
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
            <Link className="text-blue-600 underline" href={buildUserListHref(filters, window.page - 1)}>
              ← Попередня
            </Link>
          ) : (
            <span className="text-neutral-500">← Попередня</span>
          )}
          <span>
            Сторінка {window.page} з {window.totalPages} (по {ADMIN_USERS_PAGE_SIZE})
          </span>
          {window.hasNext ? (
            <Link className="text-blue-600 underline" href={buildUserListHref(filters, window.page + 1)}>
              Наступна →
            </Link>
          ) : (
            <span className="text-neutral-500">Наступна →</span>
          )}
        </nav>
      )}
    </main>
  );
}
