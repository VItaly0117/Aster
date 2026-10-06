import type { ElementType, ReactNode } from "react";
import { cx } from "@/lib/ui-variants";

// Картка-контейнер. `as` дає змогу зробити семантичний елемент (article, li, section).
export function Card({ as: Tag = "div", children, className }: { as?: ElementType; children: ReactNode; className?: string }) {
  return <Tag className={cx("rounded-card border border-line bg-white p-5", className)}>{children}</Tag>;
}

export function CardTitle({ as: Tag = "h3", children, className }: { as?: ElementType; children: ReactNode; className?: string }) {
  return <Tag className={cx("text-lg font-semibold", className)}>{children}</Tag>;
}
