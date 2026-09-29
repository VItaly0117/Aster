const ROUNDING_FACTOR = 10;

/** Incrementally updates the cached average rating and total count when a new rating arrives. */
export function addRating(
  currentAvg: number,
  currentCount: number,
  newRating: number,
): { ratingAvg: number; ratingCount: number } {
  if (!Number.isInteger(currentCount) || currentCount < 0) {
    throw new RangeError("currentCount must be a non-negative integer");
  }

  const ratingCount = currentCount + 1;
  const rawAvg = (currentAvg * currentCount + newRating) / ratingCount;
  const ratingAvg = Math.round(rawAvg * ROUNDING_FACTOR) / ROUNDING_FACTOR;

  return { ratingAvg, ratingCount };
}
