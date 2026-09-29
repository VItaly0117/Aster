const UKRAINIAN_TRANSLITERATION: Readonly<Record<string, string>> = {
  а: "a",
  б: "b",
  в: "v",
  г: "h",
  ґ: "g",
  д: "d",
  е: "e",
  є: "ie",
  ж: "zh",
  з: "z",
  и: "y",
  і: "i",
  ї: "i",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ю: "iu",
  я: "ia",
  ь: "",
  "'": "",
};

const INVALID_SLUG_CHARACTER = /[^a-z0-9-]/g;
const CONSECUTIVE_HYPHENS = /-+/g;
const EDGE_HYPHENS = /^-+|-+$/g;

export function slugify(input: string): string {
  /** Convert text into a lowercase URL slug using the specified Ukrainian transliteration. */
  const transliterated = Array.from(input.toLowerCase(), (character) =>
    Object.hasOwn(UKRAINIAN_TRANSLITERATION, character)
      ? UKRAINIAN_TRANSLITERATION[character]
      : character,
  ).join("");

  return transliterated
    .replace(INVALID_SLUG_CHARACTER, "-")
    .replace(CONSECUTIVE_HYPHENS, "-")
    .replace(EDGE_HYPHENS, "");
}
