export function pluralizeUk(count: number, forms: [string, string, string]): string {
  // Дробові та нескінченні/NaN значення граматично не мають однини чи форми для 2-4
  if (!Number.isInteger(count)) {
    return forms[2];
  }

  // Знак мінус не впливає на відмінювання слова
  const n = Math.abs(count);
  const mod10 = n % 10;
  const mod100 = n % 100;

  // Виняток для 11, бо воно читається як цілісне слово і вимагає множини
  if (mod10 === 1 && mod100 !== 11) {
    return forms[0];
  }

  // Виняток для 12-14, оскільки вони належать до другого десятка з іншим правилом
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return forms[1];
  }

  // Усі інші закінчення (0, 5-9, 11-14 тощо)
  return forms[2];
}

export function formatCountUk(count: number, forms: [string, string, string]): string {
  // Інтерполяція гарантує відсутність роздільників тисяч (на відміну від toLocaleString)
  return `${count} ${pluralizeUk(count, forms)}`;
}
