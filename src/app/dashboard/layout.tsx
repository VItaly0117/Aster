import { requireUser } from "@/lib/auth-guards";

// Друга лінія захисту кабінету (перша — src/proxy.ts): покриває всі сторінки /dashboard/**.
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  await requireUser();
  return children;
}
