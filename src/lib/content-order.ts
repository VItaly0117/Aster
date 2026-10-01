import { reorderItems } from "./reorder";

// Порядок модулів і уроків в адмінці (Епік 14): кнопки «вгору/вниз» на базі reorderItems.
// Після кожного переміщення записуємо індекси 0..n-1 — порядок без дірок і дублікатів,
// навіть якщо старі дані мали пропуски чи однакові orderIndex.

export type MoveDirection = "up" | "down";

/** Current order of rows: by orderIndex, ties broken by id (stable, deterministic). */
export function orderedIds(items: { id: string; orderIndex: number }[]): string[] {
  return [...items]
    .sort((a, b) => a.orderIndex - b.orderIndex || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((item) => item.id);
}

/** Move `id` one step; null when it is already at the edge or not in the list. */
export function moveInOrder(ids: string[], id: string, direction: MoveDirection): string[] | null {
  const from = ids.indexOf(id);
  if (from === -1) {
    return null;
  }
  const to = direction === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= ids.length) {
    return null;
  }
  return reorderItems(ids, from, to);
}

export function toOrderUpdates(ids: string[]): { id: string; orderIndex: number }[] {
  return ids.map((id, orderIndex) => ({ id, orderIndex }));
}

export function isMoveDirection(value: unknown): value is MoveDirection {
  return value === "up" || value === "down";
}
