"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, BookOpen, Settings } from "lucide-react";
import { cx } from "@/lib/ui-variants";

const ITEMS = [
  { href: "/dashboard", label: "My learning", icon: BookOpen, match: (p: string) => p === "/dashboard" },
  { href: "/dashboard#certificates", label: "Certificates", icon: Award, match: () => false },
  { href: "/dashboard/profile", label: "Profile & settings", icon: Settings, match: (p: string) => p.startsWith("/dashboard/profile") },
];

// Активний пункт визначаємо за адресою, тому навігація — клієнтський компонент.
export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon, match }) => {
        const active = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex shrink-0 items-center gap-3 rounded-full px-4 py-3 text-sm",
              active ? "bg-brand-soft font-semibold text-brand" : "text-muted-strong hover:bg-surface-muted hover:text-brand",
            )}
          >
            <Icon aria-hidden="true" className="size-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
