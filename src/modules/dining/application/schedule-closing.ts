import { scheduleClosing as schedule } from "../domain/opening";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type ScheduleClosingInput = { playerId: string; closesWhenEmpty: boolean; now: Date };

/** Sets the café to close when the food runs out, or cancels it; returns whether it is now set, which a closed café never is. The hall must already be simulated up to `now`. */
export async function scheduleClosing({ states }: DiningDeps, { playerId, closesWhenEmpty, now }: ScheduleClosingInput): Promise<boolean> {
  const state = await loadDiningState(states, playerId);
  const opening = schedule(state.opening, closesWhenEmpty);
  await states.save({ ...state, opening }, now);
  return opening.closesWhenEmpty;
}
