import { NO_STAR_VISIT, visitDueAtMs } from "../domain/star-visit";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type ReceiveStarVisitInput = { playerId: string; now: Date };

/**
 * The visit earned with 5 stars happens now, if it is due and the café is open:
 * returns true once, and the count for the next one starts over. Otherwise the
 * visit keeps waiting.
 */
export async function receiveStarVisit({ states }: Pick<DiningDeps, "states">, { playerId, now }: ReceiveStarVisitInput): Promise<boolean> {
  const state = await loadDiningState(states, playerId);
  const dueAtMs = visitDueAtMs(state.starVisit);
  if (!state.opening.isOpen || dueAtMs === null || now.getTime() < dueAtMs) return false;
  await states.save({ ...state, starVisit: { ...NO_STAR_VISIT, lastAtMs: now.getTime() } }, now);
  return true;
}
