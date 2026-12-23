import type { Opening } from "../domain/opening";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

/** Only whether it is open: asked every second by who is visiting, so it skips the rest of the hall. */
export async function getOpening({ states }: Pick<DiningDeps, "states">, playerId: string): Promise<Opening> {
  return (await loadDiningState(states, playerId)).opening;
}
