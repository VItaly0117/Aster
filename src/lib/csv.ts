export interface CsvColumn {
  header: string;
  key: string;
}

const BOM = "\uFEFF";
// RFC 4180 використовує саме CRLF як роздільник рядків
const ROW_SEPARATOR = "\r\n";
const FIELD_SEPARATOR = ",";

// Якщо поле містить кому, лапку або перенос, його необхідно брати в лапки
const NEEDS_QUOTES_RE = /[",\r\n]/;
// Запобігає виконанню тексту як макросу чи формули в табличних процесорах
const FORMULA_INJECTION_RE = /^[=+\-@\t\r]/;

/**
 * Форматує та екранує окреме поле згідно з RFC 4180 та правилами безпеки.
 */
function formatField(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  let formatted: string;

  if (value instanceof Date) {
    formatted = value.toISOString();
  } else if (typeof value === "string") {
    // Додаємо апостроф лише для рядків, щоб числа на кшталт -5 не змінювалися
    formatted = FORMULA_INJECTION_RE.test(value) ? "'" + value : value;
  } else {
    formatted = String(value);
  }

  // Згідно з RFC 4180, наявні лапки подвоюються, а все поле береться в лапки
  if (NEEDS_QUOTES_RE.test(formatted)) {
    return `"${formatted.replace(/"/g, '""')}"`;
  }

  return formatted;
}

/**
 * Генерує CSV-рядок із заданих колонок та масиву даних.
 */
export function toCsv(
  columns: CsvColumn[],
  rows: Record<string, unknown>[],
  options?: { bom?: boolean }
): string {
  const headerLine = columns.map((column) => formatField(column.header)).join(FIELD_SEPARATOR);
  const lines = [headerLine];

  for (const row of rows) {
    const line = columns.map((column) => formatField(row[column.key])).join(FIELD_SEPARATOR);
    lines.push(line);
  }

  const csvData = lines.join(ROW_SEPARATOR);

  // BOM додається для того, щоб Excel правильно визначав кодування UTF-8
  return options?.bom ? BOM + csvData : csvData;
}
