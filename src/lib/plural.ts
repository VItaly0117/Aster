/** English plural form: exactly 1 uses the singular, everything else (0, 2, 1.5, NaN...) the plural. */
export function pluralize(count: number, forms: [string, string]): string {
  return count === 1 ? forms[0] : forms[1];
}

/** "1 review", "5 reviews". Interpolation guarantees no thousands separators (unlike toLocaleString). */
export function formatCount(count: number, forms: [string, string]): string {
  return `${count} ${pluralize(count, forms)}`;
}
