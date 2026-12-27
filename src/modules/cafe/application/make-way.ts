import { DomainError } from "@/shared/kernel";
import { ensureCanPlace, ensureRoomForOneMore, replacedBy, type PlacementCandidate } from "../domain";
import { loadLayout } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";

export type MakeWayInput = {
  /** The chair or table the player dropped the new one on: it goes to the chest. */
  replacesId?: string;
  /** How many chairs the room takes, by its team: the caller (`play`) knows it. */
  maxChairs: number;
};

/**
 * Checks that a new piece may stand there and, when it replaces another, sends
 * the old one to the chest: that never adds to the room, so it works even when it is full.
 */
export async function makeWay(deps: CafeDeps, playerId: string, candidate: PlacementCandidate, { replacesId, maxChairs }: MakeWayInput): Promise<void> {
  const layout = await loadLayout(deps, playerId);
  if (!replacesId) {
    ensureRoomForOneMore(layout.items, candidate.furnitureKey, maxChairs);
    return ensureCanPlace(layout, candidate);
  }
  // A repeated request finds the old piece already gone.
  const old = await requireItem(deps, playerId, replacesId);
  if (replacedBy(layout, candidate)?.id !== old.id) throw new DomainError("cafe.overlap", undefined, { replacesId });
  ensureCanPlace(layout, candidate, old.id);
  await Promise.all([deps.items.delete(playerId, old.id), deps.stored.addOne(playerId, old.furnitureKey)]);
}
