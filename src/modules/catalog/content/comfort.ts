import type { ComfortLevel } from "../types";

/**
 * Something big to save for once the room and the team stop growing. For the
 * whole house and not for each chair model, so that no style of chair costs
 * customers (docs/decisions/salao.md, 2026-12-24).
 */
export const COMFORT_LEVELS: readonly ComfortLevel[] = [
  { level: 1, name: "Assentos macios", bonus: 0.15, unlockLevel: 28, price: { currency: "coins", amount: 1_500_000 } },
  { level: 2, name: "Conforto de hotel", bonus: 0.3, unlockLevel: 43, price: { currency: "coins", amount: 6_000_000 } },
];

export function findComfort(level: number): ComfortLevel | undefined {
  return COMFORT_LEVELS.find((comfort) => comfort.level === level);
}
