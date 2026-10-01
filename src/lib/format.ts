const FREE_PRICE_LABEL = "Безкоштовно";
const CURRENCY_SUFFIX = " грн";
const DURATION_SUFFIX = " год";

const LEVEL_LABELS = {
  BEGINNER: "Початковий",
  INTERMEDIATE: "Середній",
  ADVANCED: "Просунутий",
} as const;

export type CourseLevel = keyof typeof LEVEL_LABELS;

function groupThousands(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Formats a course price in UAH or returns free label for zero. */
export function formatPrice(price: number): string {
  if (Number.isNaN(price) || price < 0) {
    throw new RangeError("Price must be a non-negative number.");
  }

  const roundedPrice = Math.round(price);
  if (roundedPrice === 0) {
    return FREE_PRICE_LABEL;
  }

  return `${groupThousands(roundedPrice)}${CURRENCY_SUFFIX}`;
}

/** Formats a course duration in rounded whole hours. */
export function formatDuration(hours: number): string {
  if (Number.isNaN(hours) || hours < 0) {
    throw new RangeError("Duration must be a non-negative number.");
  }

  const roundedHours = Math.round(hours);
  return `${roundedHours}${DURATION_SUFFIX}`;
}

/** Formats a course difficulty level into a localized label. */
export function formatLevel(level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED"): string {
  return LEVEL_LABELS[level];
}

/** Тип курсу для картки курсу: безкоштовний чи платний (ТЗ, розділ 8). */
export function formatCourseType(price: number): string {
  return price > 0 ? "Платний" : "Безкоштовний";
}
