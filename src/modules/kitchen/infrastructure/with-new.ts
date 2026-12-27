/** The known rows with one more, in the order the database lists them: by id. */
export function withNew<T extends { id: string }>(known: readonly T[], row: T): T[] {
  if (known.some(({ id }) => id === row.id)) return [...known];
  return [...known, row].sort((a, b) => (a.id < b.id ? -1 : 1));
}
