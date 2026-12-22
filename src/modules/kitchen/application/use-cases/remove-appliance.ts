import type { KitchenDeps } from "../ports";
import { ensureRemovable, type ApplianceRef } from "./ensure-removable";

export async function removeAppliance(deps: KitchenDeps, input: ApplianceRef): Promise<void> {
  await ensureRemovable(deps, input);
  await deps.stoves.remove(input.playerId, input.placedItemId);
  await deps.counters.remove(input.playerId, input.placedItemId);
}
