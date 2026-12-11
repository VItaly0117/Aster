import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { PageShell, Panel } from "@/components/ui/page";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { DashboardNav } from "./dashboard-nav";

// Друга лінія захисту кабінету (перша — src/proxy.ts): покриває всі сторінки /dashboard/**.
// Спільна бічна колонка (профіль + навігація) за макетом Aster V2 для кабінету й налаштувань.
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireUser();
  let avatarUrl: string | null = null;
  try {
    avatarUrl = (await prisma.user.findUnique({ where: { id: user.id }, select: { avatarUrl: true } }))?.avatarUrl ?? null;
  } catch {
    // Без БД показуємо ініціал замість фото.
  }

  return (
    <PageShell width="wide" className="grid items-start gap-6 py-6 sm:gap-7 sm:py-8 lg:grid-cols-[216px_minmax(0,1fr)] lg:py-8">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
        <Panel as="div" className="flex flex-col gap-3 p-2.5 sm:gap-4 sm:p-5 lg:px-5 lg:py-6">
          <div className="hidden items-center gap-3.5 sm:flex lg:flex-col lg:items-start lg:gap-2.5 lg:pb-4">
            <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-soft font-display text-lg text-brand lg:size-14 lg:text-xl">
              {avatarUrl ? (
                <Image alt="" className="object-cover" fill sizes="56px" src={avatarUrl} unoptimized={/^https?:/.test(avatarUrl)} />
              ) : (
                user.firstName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 lg:flex-col lg:gap-1">
              <p className="text-sm font-semibold text-foreground">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted-strong">A little better, every day.</p>
            </div>
          </div>
          <DashboardNav />
          <div className="hidden flex-row items-center justify-between gap-4 rounded-card bg-surface-muted p-4 sm:flex lg:flex-col lg:items-start lg:gap-3">
            <div className="flex items-center gap-2.5 lg:flex-col lg:items-start lg:gap-3">
              <MessageCircle aria-hidden="true" className="size-5 shrink-0 text-brand" />
              <p className="text-sm font-semibold text-foreground">Here to help you grow</p>
            </div>
            <p className="text-xs leading-normal text-muted-strong">Questions along the way? Your learning team is here.</p>
            <Link className="shrink-0 text-xs font-semibold text-brand hover:text-brand-strong" href="/help">
              Visit help center →
            </Link>
          </div>
        </Panel>
      </aside>
      <div className="min-w-0">{children}</div>
    </PageShell>
  );
}
