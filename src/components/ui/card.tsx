import type { ElementType, ReactNode } from "react";
import { cx } from "@/lib/ui-variants";

// Картка-контейнер у стилі Aster: біла, з м'якою тінню. `as` дає змогу зробити семантичний елемент (article, li, section).
export function Card({ as: Tag = "div", children, className }: { as?: ElementType; children: ReactNode; className?: string }) {
  return <Tag className={cx("rounded-card bg-surface p-5 shadow-card", className)}>{children}</Tag>;
}

export function CardTitle({ as: Tag = "h3", children, className }: { as?: ElementType; children: ReactNode; className?: string }) {
  return <Tag className={cx("font-display text-xl leading-[1.2]", className)}>{children}</Tag>;
}
