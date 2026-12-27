import type { ServerClock } from "./server-clock";

export type IsSame<T> = (a: T, b: T) => boolean;

/** For small values made of plain data. */
export const sameContent = (a: unknown, b: unknown): boolean => Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);

/** Reads what `select` makes of the time. While it stays the same, the answer is the very same object. `shown`: the one on the screen, if any. */
export function nowReader<T>(
  clock: Pick<ServerClock, "tick">,
  select: (nowMs: number) => T,
  isSame: IsSame<T>,
  shown: () => { value: T } | null,
): () => T {
  let last: { tick: number; value: T } | null = null;
  return () => {
    const tick = clock.tick();
    if (last?.tick === tick) return last.value;
    const before = last ?? shown();
    const value = select(tick);
    last = { tick, value: before && isSame(before.value, value) ? before.value : value };
    return last.value;
  };
}
