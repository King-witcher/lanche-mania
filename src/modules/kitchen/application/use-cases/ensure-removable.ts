import { ensure } from "@/shared/kernel";
import { isCounterEmpty } from "../../domain/counter";
import { isStoveEmpty } from "../../domain/stove";
import type { KitchenDeps } from "../ports";

export type ApplianceRef = { playerId: string; placedItemId: string };

/**
 * Selling a stove with food (even spoiled) or a counter with servings would
 * silently destroy what the player paid for, so it is refused. Ids that are
 * not kitchen appliances pass: `play` may ask about any furniture.
 */
export async function ensureRemovable(
  { stoves, counters }: KitchenDeps,
  { playerId, placedItemId }: ApplianceRef,
): Promise<void> {
  const stove = await stoves.find(playerId, placedItemId);
  ensure(!stove || isStoveEmpty(stove), "kitchen.stove_not_empty", { placedItemId });

  const counter = await counters.find(playerId, placedItemId);
  ensure(!counter || isCounterEmpty(counter), "kitchen.counter_not_empty", { placedItemId });
}
