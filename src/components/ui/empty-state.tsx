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
    <div className={cx("rounded-card border border-dashed border-line-strong px-6 py-10 text-center", className)}>
      <p className="font-semibold">{title}</p>
      {children ? <div className="mt-2 text-sm text-muted-strong">{children}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
