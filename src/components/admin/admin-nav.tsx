"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BookOpen, ClipboardCheck, FolderTree, LayoutDashboard, Newspaper, UserRound, Users, type LucideIcon } from "lucide-react";

// Навігація адмін-панелі (Епіки 13–15). Клієнтський компонент лише заради підсвічування
// активного розділу; доступ перевіряє сервер (admin/layout.tsx і кожен Server Action).

export const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", exact: true, icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/assignments", label: "Assignments", icon: ClipboardCheck },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/instructors", label: "Instructors", icon: UserRound },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
] as const satisfies readonly { href: string; label: string; exact?: boolean; icon: LucideIcon }[];

function isActive(pathname: string, href: string, exact: boolean): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav() {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {ADMIN_NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href, "exact" in item && item.exact);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-control px-3 py-2.5 font-semibold ${active ? "bg-brand-soft text-brand" : "text-muted-strong hover:bg-surface-muted"}`}
            >
              <Icon aria-hidden="true" className="size-[18px] shrink-0" />
              {item.label}
            </Link>
          </li>
        );
      })}
      <li className="mt-2 border-t border-line-soft pt-2">
        <Link href="/" className="flex items-center gap-3 rounded-control px-3 py-2.5 font-semibold text-muted-strong hover:bg-surface-muted">
          <ArrowLeft aria-hidden="true" className="size-[18px] shrink-0" />
          Back to site
        </Link>
      </li>
    </ul>
  );
}
