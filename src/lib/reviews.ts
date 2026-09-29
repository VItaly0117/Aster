const DECIMAL_FACTOR = 10;
const MINIMUM_RATING = 1;

/** Return the arithmetic mean of ratings rounded to one decimal place. */
export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) {
    return 0;
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  const mean = total / ratings.length;

  return Math.round(mean * DECIMAL_FACTOR) / DECIMAL_FACTOR;
}

/** Return whether a value is an integer within the selected rating scale. */
export function isValidRating(value: number, scale: 5 | 10): boolean {
  return Number.isInteger(value) && value >= MINIMUM_RATING && value <= scale;
}
