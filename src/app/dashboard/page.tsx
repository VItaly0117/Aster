import { ACCESS_DENIED_PARAM } from "@/lib/access-control";
import { requireUser } from "@/lib/auth-guards";

// Особистий кабінет студента — Епік 2 (docs/07-task-backlog.md).
// TODO: профіль, "Мої курси" (% проходження), "Завершені курси", "Отримані сертифікати".
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const accessDenied = (await searchParams)[ACCESS_DENIED_PARAM] === "1";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      {accessDenied && (
        <p role="alert" className="mb-6 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          Доступ заборонено: ця сторінка доступна лише адміністраторам.
        </p>
      )}
      <h1 className="text-2xl font-semibold">Особистий кабінет</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Вітаємо, {user.firstName} {user.lastName}! Заглушка — Епік 2.
      </p>
    </main>
  );
}
