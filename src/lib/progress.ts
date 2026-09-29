const PERCENTAGE_MULTIPLIER = 100;

/**
 * Calculates the course completion percentage as an integer from 0 to 100.
 */
export function calculateProgressPercent(completed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  const clampedCompleted = Math.max(0, Math.min(completed, total));
  return Math.round((clampedCompleted / total) * PERCENTAGE_MULTIPLIER);
}
