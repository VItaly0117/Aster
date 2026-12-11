import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth-guards";

// Каркас адмін-панелі (Епіки 13–15). requireAdmin() тут — друга лінія захисту сторінок
// /admin/** (перша — src/proxy.ts). Server Actions layout НЕ захищає: кожна дія сама
// викликає requireAdmin().
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-8 sm:px-8 lg:flex-row lg:gap-10 lg:px-8 lg:py-10">
      <aside className="lg:w-52 lg:shrink-0">
        {/* Мобільний: меню згорнуте в <details> (працює без JS). Десктоп: завжди відкрите. */}
        <details className="group rounded-card bg-surface shadow-card lg:hidden">
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold">Admin panel menu</summary>
          <nav aria-label="Admin panel (mobile menu)" className="px-2 pb-2">
            <AdminNav />
          </nav>
        </details>
        <nav aria-label="Admin panel" className="hidden rounded-card bg-surface p-3 shadow-card lg:sticky lg:top-28 lg:block">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wide text-brand">Admin panel</p>
          <AdminNav />
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
