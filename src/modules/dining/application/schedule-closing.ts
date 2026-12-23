import { scheduleClosing as schedule } from "../domain/opening";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type ScheduleClosingInput = { playerId: string; closesWhenEmpty: boolean; now: Date };

/** Sets the café to close when the food runs out, or cancels it. The hall must already be simulated up to `now`. */
export async function scheduleClosing({ states }: DiningDeps, { playerId, closesWhenEmpty, now }: ScheduleClosingInput): Promise<void> {
  const state = await loadDiningState(states, playerId);
  await states.save({ ...state, opening: schedule(state.opening, closesWhenEmpty) }, now);
}
