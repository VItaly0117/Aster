const CATALOG_PATH = "/catalog";
const CATEGORY_PARAM = "category";

/**
 * Повертає відносний шлях до каталогу з закодованим параметром фільтрації за категорією.
 */
export function categoryCatalogHref(name: string): string {
  const searchParams = new URLSearchParams([[CATEGORY_PARAM, name]]);
  return `${CATALOG_PATH}?${searchParams.toString()}`;
}
