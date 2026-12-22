import { WAITERS, maxWaitersForLevel } from "@/modules/catalog";

export function canHireWaiter(currentCount: number, playerLevel: number): boolean {
  return currentCount < maxWaitersForLevel(playerLevel);
}

/** Picked in order by how many waiters the player already has, so names are deterministic. */
export function waiterNameFor(currentCount: number): string {
  const name = WAITERS[currentCount % WAITERS.length].name;
  const round = Math.floor(currentCount / WAITERS.length);
  return round === 0 ? name : `${name} ${round + 1}`;
}
