import Link from "next/link";
import { buildUserExportHref } from "@/lib/admin-export";
import { ADMIN_USERS_PAGE_SIZE, loadAdminUsers } from "@/lib/admin-users-data";
import { requireAdmin } from "@/lib/auth-guards";
import { buildUserListHref, parseUserListParams } from "@/lib/users";
import { UserRowActions } from "./user-row-actions";
import { alertClassName, cx } from "@/lib/ui-variants";

// Адмін-панель: користувачі — Епік 13 (docs/07-task-backlog.md). Пошук, фільтри та сторінка
// — у GET-параметрах (посилання можна скопіювати), зміни — Server Action updateAdminUser.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

const inputClassName = "rounded-control border border-line-strong px-3 py-2 text-sm";

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  // Layout уже перевірив доступ; тут потрібен id поточного адміна (cache() — без зайвого запиту).
  const admin = await requireAdmin();
  const { filters, page } = parseUserListParams(await searchParams);
  const { loaded, users, window } = await loadAdminUsers(filters, page);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <main>
      <h1 className="text-2xl font-semibold">Users</h1>

      <form method="get" action="/admin/users" className="mt-4 flex flex-wrap items-end gap-2" role="search">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Search (name or email)</span>
          <input type="search" name="q" defaultValue={filters.search ?? ""} className={`${inputClassName} w-64 max-w-full`} />
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Role</span>
          <select name="role" defaultValue={filters.role ?? ""} className={inputClassName}>
            <option value="">All</option>
            <option value="STUDENT">Students</option>
            <option value="ADMIN">Administrators</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-muted-strong">Status</span>
          <select
            name="status"
            defaultValue={filters.blocked === undefined ? "" : filters.blocked ? "blocked" : "active"}
            className={inputClassName}
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </label>
        <button type="submit" className="rounded-control bg-brand px-4 py-2 text-sm font-medium text-white">
          Search
        </button>
        {hasFilters && (
          <Link href="/admin/users" className="px-2 py-2 text-sm text-brand underline">
            Reset
          </Link>
        )}
      </form>

      {!loaded && (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load the users. Please refresh the page later.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted">Found: {window.totalItems}</p>
        {/* Звичайне посилання, не Link: файл із route handler, без клієнтської навігації й prefetch. */}
        <a className="text-brand underline" href={buildUserExportHref(filters)} download>
          Export to CSV{hasFilters ? " (with filters)" : ""}
        </a>
      </div>

      {users.length === 0 ? (
        loaded && <p className="mt-3 text-sm text-muted">No one found.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="py-2 pr-3 font-medium">User</th>
                <th className="py-2 pr-3 font-medium">Role</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 pr-3 font-medium">Registered</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-line-soft align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">
                      <Link className="text-brand underline" href={`/admin/users/${user.id}`}>
                        {user.firstName} {user.lastName}
                      </Link>
                      {user.id === admin.id && <span className="ml-1 text-xs text-muted">(you)</span>}
                    </p>
                    <p className="text-muted">{user.email}</p>
                  </td>
                  <td className="py-2 pr-3">{user.role === "ADMIN" ? "Administrator" : "Student"}</td>
                  <td className="py-2 pr-3">
                    {user.isBlocked ? (
                      <span className="rounded-control bg-danger-soft px-1.5 py-0.5 text-danger">Blocked</span>
                    ) : (
                      <span className="text-success">Active</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 text-muted">{dateFormatter.format(user.createdAt)}</td>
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
        <nav aria-label="Pages" className="mt-4 flex items-center gap-4 text-sm">
          {window.hasPrev ? (
            <Link className="text-brand underline" href={buildUserListHref(filters, window.page - 1)}>
              ← Previous
            </Link>
          ) : (
            <span className="text-muted">← Previous</span>
          )}
          <span>
            Page {window.page} of {window.totalPages} ( {ADMIN_USERS_PAGE_SIZE})
          </span>
          {window.hasNext ? (
            <Link className="text-brand underline" href={buildUserListHref(filters, window.page + 1)}>
              Next →
            </Link>
          ) : (
            <span className="text-muted">Next →</span>
          )}
        </nav>
      )}
    </main>
  );
}
