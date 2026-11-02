import { dedupeCategoryNames } from "./categories";
import { slugify } from "./slug";

// Довідник категорій в адмінці (Епік 3). Назви чистимо й перевіряємо на дублікати тими ж
// правилами, що й dedupeCategoryNames (без урахування регістру, після trim).

const NAME_MAX_LENGTH = 100;
const FALLBACK_SLUG = "category";

export function normalizeCategoryName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function validateCategoryName(value: unknown): { ok: true; name: string } | { ok: false; message: string } {
  const name = typeof value === "string" ? normalizeCategoryName(value) : "";
  if (name === "") {
    return { ok: false, message: "Enter a category name" };
  }
  if (name.length > NAME_MAX_LENGTH) {
    return { ok: false, message: `The name can be up to ${NAME_MAX_LENGTH} characters` };
  }
  if (slugify(name) === "") {
    return { ok: false, message: "The name must contain letters or numbers" };
  }
  return { ok: true, name };
}

export function isDuplicateCategoryName(
  name: string,
  existing: { id: string; name: string }[],
  exceptId?: string,
): boolean {
  const others = existing.filter((category) => category.id !== exceptId).map((category) => normalizeCategoryName(category.name));
  const normalized = normalizeCategoryName(name);
  // Якщо після дедуплікації список не виріс — така назва вже є.
  return dedupeCategoryNames([...others, normalized]).length === dedupeCategoryNames(others).length;
}

/** slugify(name), plus "-2", "-3", … when the slug is already taken. */
export function uniqueSlug(name: string, takenSlugs: ReadonlySet<string>): string {
  const base = slugify(name) || FALLBACK_SLUG;
  if (!takenSlugs.has(base)) {
    return base;
  }
  for (let suffix = 2; ; suffix++) {
    const candidate = `${base}-${suffix}`;
    if (!takenSlugs.has(candidate)) {
      return candidate;
    }
  }
}
