import { afterNeighborRating } from "../domain/reputation";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type ReceiveRatingInput = {
  playerId: string;
  /** How many satisfied customers it counts as. */
  worth: number;
  now: Date;
};

/** A neighbor gave this café five stars, or tidied it up. The hall must be simulated up to `now` first. */
export async function receiveRating({ states }: Pick<DiningDeps, "states">, { playerId, worth, now }: ReceiveRatingInput): Promise<void> {
  const state = await loadDiningState(states, playerId);
  const { reputation } = afterNeighborRating({ reputation: state.reputation, floor: state.reputationFloor }, worth);
  await states.save({ ...state, reputation }, now);
}
