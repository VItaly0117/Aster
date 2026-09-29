/**
 * Returns a new array with the item at fromIndex moved to toIndex.
 */
export function reorderItems<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex < 0 || fromIndex >= items.length) {
    throw new RangeError(`fromIndex ${fromIndex} is out of bounds for array of length ${items.length}`);
  }
  
  if (toIndex < 0 || toIndex >= items.length) {
    throw new RangeError(`toIndex ${toIndex} is out of bounds for array of length ${items.length}`);
  }

  const result = [...items];
  const [movedItem] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, movedItem);

  return result;
}
