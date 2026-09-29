// src/lib/categories.ts

const UKRAINIAN_ALPHABET = "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя";
const NON_ALPHABET_RANK_BASE = 1000;

function ukrainianCharRank(char: string): number {
  const index = UKRAINIAN_ALPHABET.indexOf(char);
  if (index !== -1) return index;
  return NON_ALPHABET_RANK_BASE + char.charCodeAt(0);
}

function compareUkrainian(a: string, b: string): number {
  const lowerA = a.toLowerCase();
  const lowerB = b.toLowerCase();
  const length = Math.min(lowerA.length, lowerB.length);

  for (let i = 0; i < length; i++) {
    const rankDiff = ukrainianCharRank(lowerA[i]) - ukrainianCharRank(lowerB[i]);
    if (rankDiff !== 0) return rankDiff;
  }

  return lowerA.length - lowerB.length;
}

/** Return a new array of names sorted by Ukrainian alphabetical order. */
export function sortCategoryNames(names: string[]): string[] {
  return [...names].sort(compareUkrainian);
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
