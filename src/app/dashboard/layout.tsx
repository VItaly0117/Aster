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
    <PageShell width="wide" className="grid items-start gap-8 lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-7">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
        <Panel as="div" className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4 lg:flex-col lg:items-start">
            <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-soft font-display text-xl text-brand">
              {avatarUrl ? (
                <Image alt="" className="object-cover" fill sizes="56px" src={avatarUrl} unoptimized={/^https?:/.test(avatarUrl)} />
              ) : (
                user.firstName.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <p className="text-[15px] font-semibold text-foreground">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted">A little better, every day.</p>
            </div>
          </div>
          <DashboardNav />
          <div className="hidden flex-col gap-2 rounded-card bg-surface-muted p-4 lg:flex">
            <MessageCircle aria-hidden="true" className="size-5 text-brand" />
            <p className="text-sm font-semibold text-foreground">Here to help you grow</p>
            <p className="text-xs leading-normal text-muted">Questions along the way? Your learning team is here.</p>
            <Link className="text-xs font-semibold text-brand hover:text-brand-strong" href="/blog">
              Read our blog →
            </Link>
          </div>
        </Panel>
      </aside>
      <div className="min-w-0">{children}</div>
    </PageShell>
  );
}
