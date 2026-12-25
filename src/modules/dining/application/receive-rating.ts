import { afterNeighborRating } from "../domain/reputation";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type ReceiveRatingInput = {
  playerId: string;
  /** How many minutes serving the best menu it counts as. */
  worthMinutes: number;
  now: Date;
};

/** A neighbor gave this café five stars, or tidied it up. The hall must be simulated up to `now` first. */
export async function receiveRating({ states }: Pick<DiningDeps, "states">, { playerId, worthMinutes, now }: ReceiveRatingInput): Promise<void> {
  const state = await loadDiningState(states, playerId);
  await states.save({ ...state, reputation: afterNeighborRating(state.reputation, worthMinutes) }, now);
}
