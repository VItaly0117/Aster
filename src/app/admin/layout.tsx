import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth-guards";

// Каркас адмін-панелі (Епіки 13–15). requireAdmin() тут — друга лінія захисту сторінок
// /admin/** (перша — src/proxy.ts). Server Actions layout НЕ захищає: кожна дія сама
// викликає requireAdmin().
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="md:w-52 md:shrink-0">
        {/* Мобільний: меню згорнуте в <details> (працює без JS). Десктоп: завжди відкрите. */}
        <details className="group rounded border border-neutral-200 md:hidden">
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium">Меню адмін-панелі</summary>
          <nav aria-label="Адмін-панель (мобільне меню)" className="px-2 pb-2">
            <AdminNav />
          </nav>
        </details>
        <nav aria-label="Адмін-панель" className="hidden md:block">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Адмін-панель</p>
          <AdminNav />
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
