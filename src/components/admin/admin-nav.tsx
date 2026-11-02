"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Навігація адмін-панелі (Епіки 13–15). Клієнтський компонент лише заради підсвічування
// активного розділу; доступ перевіряє сервер (admin/layout.tsx і кожен Server Action).

export const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/assignments", label: "Assignments" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/instructors", label: "Instructors" },
  { href: "/admin/blog", label: "Blog" },
] as const;

function isActive(pathname: string, href: string, exact: boolean): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav() {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {ADMIN_NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href, "exact" in item && item.exact);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-control px-3 py-2 ${active ? "bg-neutral-900 text-white" : "hover:bg-surface-muted"}`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
      <li className="mt-2 border-t border-line pt-2">
        <Link href="/" className="block rounded-control px-3 py-2 text-muted-strong hover:bg-surface-muted">
          ← Back to site
        </Link>
      </li>
    </ul>
  );
}
