const CONTROL_CHARS_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g;
const ZERO_WIDTH_BIDI_REGEX = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
const CR_LF_REGEX = /\r\n?/g;
const TAB_REGEX = /\t/g;
const MULTI_SPACE_REGEX = / +/g;
const NEWLINE_RUN_REGEX = /\n+/g;
const LINE_EDGE_SPACE_REGEX = /^ +| +$/gm;
const TRIPLE_NEWLINE_REGEX = /\n{3,}/g;

export function normalizeUserText(
  input: unknown,
  options?: { multiline?: boolean; maxLength?: number }
): string {
  if (typeof input !== "string") {
    return "";
  }

  // Уніфікуємо Unicode-символи (наприклад, діакритику), щоб уникнути проблем із пошуком і порівнянням
  let text = input.normalize("NFC");

  // Вилучаємо символи, які не несуть текстового навантаження або можуть ламати відображення
  text = text.replace(CONTROL_CHARS_REGEX, "");
  text = text.replace(ZERO_WIDTH_BIDI_REGEX, "");

  // Зводимо переноси рядків до одного стандарту (UNIX)
  text = text.replace(CR_LF_REGEX, "\n");
  
  // Перетворюємо табуляції на пробіли для простішого управління відступами
  text = text.replace(TAB_REGEX, " ");
  
  // Стискаємо поспіль йдучі пробіли, щоб уникнути візуального сміття
  text = text.replace(MULTI_SPACE_REGEX, " ");

  if (!options?.multiline) {
    // В однорядковому режимі переноси вважаються пробілами
    text = text.replace(NEWLINE_RUN_REGEX, " ");
    // Повторно стискаємо пробіли, які могли утворитися на місці переносів
    text = text.replace(MULTI_SPACE_REGEX, " ");
  } else {
    // В багаторядковому режимі чистимо краї рядків та уникаємо завеликих порожніх відступів
    text = text.replace(LINE_EDGE_SPACE_REGEX, "");
    text = text.replace(TRIPLE_NEWLINE_REGEX, "\n\n");
  }

  // Вилучаємо зайві пробіли на початку та в кінці усього тексту
  text = text.trim();

  const maxLength = options?.maxLength;
  if (maxLength !== undefined) {
    // Використовуємо Array.from для неподільності сурогатних пар та емодзі при розрахунку довжини
    const chars = Array.from(text);
    if (chars.length > maxLength) {
      text = chars.slice(0, maxLength).join("");
      // Обрізаємо ще раз, оскільки після скорочення на краях міг опинитися пробіл
      text = text.trim();
    }
  }

  return text;
}
