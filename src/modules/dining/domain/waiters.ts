import { WAITERS, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";

export function canHireWaiter(currentCount: number, playerLevel: number): boolean {
  return currentCount < maxWaitersForLevel(playerLevel);
}

export function waiterHirePriceFor(currentCount: number): number {
  return waiterHirePrice(currentCount);
}

/** Picked in order by how many waiters the player already has, so names are deterministic. */
export function waiterNameFor(currentCount: number): string {
  const name = WAITERS[currentCount % WAITERS.length].name;
  const round = Math.floor(currentCount / WAITERS.length);
  return round === 0 ? name : `${name} ${round + 1}`;
}
