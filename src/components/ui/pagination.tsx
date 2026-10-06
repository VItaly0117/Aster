import Link from "next/link";
import { getPageItems } from "@/lib/pagination-items";
import { cx } from "@/lib/ui-variants";

// Спільна пагінація: стала кількість елементів (7), «Назад/Далі», aria-current на поточній сторінці.
// Посилання будує викликач (buildHref), тож компонент не знає ні про фільтри, ні про GET-параметри.

const itemClassName = "inline-flex min-w-9 items-center justify-center rounded-control border px-2 py-1 text-sm";

export function Pagination({
  page,
  totalPages,
  buildHref,
  label = "Сторінки",
  className,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
  label?: string;
  className?: string;
}) {
  if (totalPages <= 1) {
    return null;
  }
  const items = getPageItems(page, totalPages);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav aria-label={label} className={cx("mt-6 flex flex-wrap items-center gap-1", className)}>
      {hasPrev ? (
        <Link className={cx(itemClassName, "border-line-strong hover:bg-surface-muted")} href={buildHref(page - 1)} rel="prev">
          ← Назад
        </Link>
      ) : (
        <span className={cx(itemClassName, "border-line text-muted")} aria-disabled="true">
          ← Назад
        </span>
      )}
      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span key={`e${index}`} aria-hidden="true" className="px-1 text-muted">
            …
          </span>
        ) : item === page ? (
          <span key={item} aria-current="page" className={cx(itemClassName, "border-brand bg-brand font-medium text-white")}>
            {item}
          </span>
        ) : (
          <Link key={item} className={cx(itemClassName, "border-line-strong hover:bg-surface-muted")} href={buildHref(item)} aria-label={`Сторінка ${item}`}>
            {item}
          </Link>
        ),
      )}
      {hasNext ? (
        <Link className={cx(itemClassName, "border-line-strong hover:bg-surface-muted")} href={buildHref(page + 1)} rel="next">
          Далі →
        </Link>
      ) : (
        <span className={cx(itemClassName, "border-line text-muted")} aria-disabled="true">
          Далі →
        </span>
      )}
    </nav>
  );
}
