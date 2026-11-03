// src/lib/categories.ts

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

/** Return a new array of names sorted alphabetically (case-insensitive, numbers in natural order). */
export function sortCategoryNames(names: string[]): string[] {
  return [...names].sort(collator.compare);
}

/** Return a new array with duplicates removed, keeping the first trimmed occurrence. */
export function dedupeCategoryNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const name of names) {
    const trimmed = name.trim();
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }

  return result;
}
