import { openOrClose } from "../domain/opening";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type SetOpenInput = { playerId: string; isOpen: boolean; now: Date };

/** Opens or closes the café. The hall must already be simulated up to `now`. */
export async function setOpen({ states }: DiningDeps, { playerId, isOpen, now }: SetOpenInput): Promise<void> {
  const state = await loadDiningState(states, playerId);
  await states.save({ ...state, opening: openOrClose(state.opening, isOpen, now.getTime()) }, now);
}
