import { loadCategoriesWithCounts } from "@/lib/admin-courses-data";
import { CategoryRow, NewCategoryForm } from "./category-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

// Довідник категорій — Епік 3 (адмінська частина): створення, перейменування, видалення.
// Категорію з курсами видалити не можна (canDeleteReference).
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  let categories: Awaited<ReturnType<typeof loadCategoriesWithCounts>> | null = null;
  try {
    categories = await loadCategoriesWithCounts();
  } catch (error) {
    console.error("[admin/categories] Не вдалося завантажити категорії:", error);
  }

  return (
    <main className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Категорії</h1>
      <div className="mt-4">
        <NewCategoryForm />
      </div>
      {categories === null ? (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          Не вдалося завантажити категорії. Спробуйте оновити сторінку пізніше.
        </p>
      ) : categories.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Категорій ще немає.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line-soft">
          {categories.map((category) => (
            <li key={category.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between">
              <CategoryRow id={category.id} name={category.name} />
              <p className="text-sm text-muted">
                <code>{category.slug}</code> · курсів: {category._count.courses}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
