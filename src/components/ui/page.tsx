import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/ui-variants";

// Каркас внутренних сторінок у стилі Aster: ширина контейнера, відступи, заголовок розділу.
// Ширини: wide — як на головній (1440 px), default — сторінки зі списками й формами, reading — довгий текст,
// narrow — картка входу чи реєстрації.
const WIDTHS = {
  wide: "max-w-[1440px] px-4 sm:px-8 lg:px-[72px]",
  default: "max-w-6xl px-4 sm:px-8",
  reading: "max-w-3xl px-4 sm:px-8",
  narrow: "max-w-md px-4",
} as const;

export type PageWidth = keyof typeof WIDTHS;

export function PageShell({
  width = "default",
  as: Tag = "main",
  className,
  children,
}: {
  width?: PageWidth;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cx("mx-auto w-full py-10 lg:py-14", WIDTHS[width], className)}>{children}</Tag>;
}

/** Заголовок сторінки: невеликий підпис-«eyebrow», заголовок шрифтом Lora, опис і блок дій праворуч. */
export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
  as: Tag = "h1",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <header className={cx("mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="flex min-w-0 flex-col gap-2.5">
        {eyebrow && <p className="text-[11px] font-semibold uppercase leading-normal tracking-wide text-brand">{eyebrow}</p>}
        <Tag className="font-display text-4xl leading-[1.1] text-foreground lg:text-[44px]">{title}</Tag>
        {description && <p className="max-w-2xl text-base leading-normal text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Біла картка з тінню (як картки курсів на головній). Для панелей, форм, блоків із даними. */
export function Panel({
  as: Tag = "section",
  className,
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "className" | "children"> & { [dataAttribute: `data-${string}`]: unknown }) {
  // ...rest: id, aria-* і data-* (напр. data-reveal) мають дійти до елемента, а не загубитися.
  return (
    <Tag className={cx("rounded-card bg-surface p-6 shadow-card", className)} {...rest}>
      {children}
    </Tag>
  );
}
