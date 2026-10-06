export type PageItem = number | "ellipsis";

export function getPageItems(current: number, total: number, siblings: number = 1): PageItem[] {
  // Ігноруємо некоректну або нульову кількість сторінок
  if (!Number.isFinite(total) || total < 1) {
    return [];
  }

  const safeTotal = Math.trunc(total);

  // Страхуємось від NaN та дробових значень, щоб уникнути помилок обчислень
  let safeCurrent = Math.trunc(current);
  if (Number.isNaN(safeCurrent)) {
    safeCurrent = 1;
  }

  // Притискаємо поточну сторінку до наявних меж, щоб уникнути виходу за межі масиву
  safeCurrent = Math.max(1, Math.min(safeCurrent, safeTotal));

  // Фіксована максимальна кількість елементів забезпечує стабільний розмір інтерфейсу
  const slots = 2 * siblings + 5;

  // Якщо сторінок мало, виводимо весь список без прочерків
  if (safeTotal <= slots) {
    return range(1, safeTotal);
  }

  const left = Math.max(safeCurrent - siblings, 1);
  const right = Math.min(safeCurrent + siblings, safeTotal);

  // Визначаємо, чи потрібні прочерки (ellipsis) з боків
  const showLeftEllipsis = left > siblings + 2;
  const showRightEllipsis = right < safeTotal - (siblings + 1);

  // Кількість чисел з одного краю, якщо інший край має прочерк
  const edgeCount = 3 + 2 * siblings;

  // Показуємо початок списку (без прочерків зліва)
  if (!showLeftEllipsis && showRightEllipsis) {
    return [...range(1, edgeCount), "ellipsis", safeTotal];
  }

  // Показуємо хвіст списку (без прочерків справа)
  if (showLeftEllipsis && !showRightEllipsis) {
    return [1, "ellipsis", ...range(safeTotal - edgeCount + 1, safeTotal)];
  }

  // Показуємо поточну сторінку посередині з прочерками по краях
  return [1, "ellipsis", ...range(left, right), "ellipsis", safeTotal];
}

// Допоміжна функція для генерації послідовності чисел
function range(start: number, end: number): number[] {
  const length = end - start + 1;
  return Array.from({ length }, (_, index) => start + index);
}
