import { requireAdmin } from "@/lib/auth-guards";

// Друга лінія захисту адмін-зони (перша — src/proxy.ts): покриває всі сторінки /admin/**.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return children;
}
