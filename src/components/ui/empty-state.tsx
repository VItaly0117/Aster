import type { ReactNode } from "react";
import { cx } from "@/lib/ui-variants";

// Порожній стан списку: пояснення і, за потреби, наступний крок (кнопка або посилання).
export function EmptyState({
  title,
  children,
  action,
  className,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center", className)}>
      <p className="font-display text-xl text-foreground">{title}</p>
      {children ? <div className="mt-2 text-sm text-muted">{children}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
