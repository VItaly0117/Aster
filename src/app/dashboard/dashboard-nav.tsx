"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, BookOpen, Settings } from "lucide-react";
import { cx } from "@/lib/ui-variants";

const ITEMS = [
  { href: "/dashboard", label: "My learning", mobileLabel: "My learning", icon: BookOpen, match: (p: string) => p === "/dashboard" },
  { href: "/dashboard#certificates", label: "Certificates", mobileLabel: "Certificates", icon: Award, match: () => false },
  { href: "/dashboard/profile", label: "Profile & settings", mobileLabel: "Settings", icon: Settings, match: (p: string) => p.startsWith("/dashboard/profile") },
];

// Активний пункт визначаємо за адресою, тому навігація — клієнтський компонент.
export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:flex lg:flex-col lg:gap-1.5">
      {ITEMS.map(({ href, label, mobileLabel, icon: Icon, match }) => {
        const active = match(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex flex-col items-center justify-center gap-1 rounded-[14px] px-2 py-2.5 text-center text-[11px] transition sm:flex-row sm:gap-2.5 sm:rounded-full sm:px-3.5 sm:py-3 sm:text-[13px] lg:justify-start lg:gap-3",
              active ? "bg-brand-soft font-semibold text-brand" : "text-muted hover:bg-surface-muted hover:text-brand",
            )}
          >
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            <span className="sm:hidden">{mobileLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
