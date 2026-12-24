/** Returns a copy of the list with one entry moved up (-1) or down (1). */
export function moveItem<T>(list: T[], index: number, step: 1 | -1): T[] {
  const next = [...list];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
}
