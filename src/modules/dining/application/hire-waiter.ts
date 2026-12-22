import { waiterHirePrice } from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import { DiningError } from "../domain/errors";
import { canHireWaiter, waiterNameFor } from "../domain/waiters";
import type { DiningDeps } from "./ports";
import type { WaiterView } from "./views";

export type HireWaiterInput = { playerId: string; playerLevel: number; now: Date };

export type HireWaiterResult = { price: number; waiter: WaiterView };

/** Adds a waiter and returns its price; the caller (play) debits the coins. */
export async function hireWaiter(
  deps: DiningDeps,
  { playerId, playerLevel, now }: HireWaiterInput,
): Promise<HireWaiterResult> {
  const current = await deps.waiters.countByPlayer(playerId);
  ensure(canHireWaiter(current, playerLevel), DiningError.waiterLimit, { current, playerLevel });

  const waiter = await deps.waiters.add({ playerId, name: waiterNameFor(current), hiredAt: now });
  return { price: waiterHirePrice(current), waiter: { id: waiter.id, name: waiter.name } };
}
