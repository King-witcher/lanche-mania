/** When a customer came in: the minute of the simulation, and their place among who came in it. */
export type Arrival = { minute: number; nth: number };

/**
 * The counter a customer eats from (GDD §6): any with food, all equally likely
 * however full. So one with few servings empties soon and takes the next dish.
 */
export function chooseCounter<T extends { servings: number }>(counters: readonly T[], arrival: Arrival): T | undefined {
  const withFood = counters.filter((counter) => counter.servings > 0);
  return withFood[Math.floor(roll(arrival) * withFood.length)];
}

/**
 * A number in [0, 1) that looks random but depends only on the arrival, so the
 * same customer orders the same however the interval is split into syncs.
 */
function roll({ minute, nth }: Arrival): number {
  let hash = Math.imul(minute, 0x9e3779b1) ^ Math.imul(nth + 1, 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}
