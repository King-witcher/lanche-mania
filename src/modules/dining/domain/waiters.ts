import { maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";

/** Picked in order by how many waiters the player already has, so names are deterministic. */
const WAITER_NAMES = [
  "Joana",
  "Tião",
  "Marlene",
  "Zé Carlos",
  "Dona Cida",
  "Juninho",
  "Rosana",
  "Betão",
] as const;

export function canHireWaiter(currentCount: number, playerLevel: number): boolean {
  return currentCount < maxWaitersForLevel(playerLevel);
}

export function waiterHirePriceFor(currentCount: number): number {
  return waiterHirePrice(currentCount);
}

export function waiterNameFor(currentCount: number): string {
  const name = WAITER_NAMES[currentCount % WAITER_NAMES.length];
  const round = Math.floor(currentCount / WAITER_NAMES.length);
  return round === 0 ? name : `${name} ${round + 1}`;
}
