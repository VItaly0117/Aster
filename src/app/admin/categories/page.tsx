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
    console.error("[admin/categories] Failed to load categories:", error);
  }

  return (
    <main className="max-w-3xl">
      <h1 className="font-display text-[32px] leading-[1.15] text-foreground">Categories</h1>
      <div className="mt-4">
        <NewCategoryForm />
      </div>
      {categories === null ? (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load the categories. Please refresh the page later.
        </p>
      ) : categories.length === 0 ? (
        <p className="mt-6 text-sm text-muted">There are no categories yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line-soft">
          {categories.map((category) => (
            <li key={category.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between">
              <CategoryRow id={category.id} name={category.name} />
              <p className="text-sm text-muted">
                <code>{category.slug}</code> · Courses: {category._count.courses}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
