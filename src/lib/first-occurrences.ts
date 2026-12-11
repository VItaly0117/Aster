// Для кількох добірок на одній сторінці повертає ключі «добірка:id» лише для першої появи кожного id.
// Потрібно для морфу карток: ім'я ViewTransition на сторінці має бути унікальним.
export function firstOccurrences(lists: ReadonlyArray<readonly [string, ReadonlyArray<{ id: string }>]>): Set<string> {
  const seen = new Set<string>();
  const keys = new Set<string>();
  for (const [listKey, items] of lists) {
    for (const item of items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      keys.add(`${listKey}:${item.id}`);
    }
  }
  return keys;
}
