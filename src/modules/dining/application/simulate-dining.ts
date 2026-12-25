import { simulateDining, type CounterSupply, type DiningSimulationResult } from "../domain/simulate";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type SimulateDiningInput = {
  playerId: string;
  seats: number;
  /** See `PopularitySources`. */
  decorPoints: number;
  comfortLevel: number;
  counters: readonly CounterSupply[];
  now: Date;
};

/**
 * Advances the hall from the last simulation up to `now` and persists the
 * hall's own state. The caller (play) applies `consumption` to the counters,
 * and the kitchen tells what those servings were sold for.
 */
export async function simulateDiningUntil(
  deps: DiningDeps,
  { playerId, seats, decorPoints, comfortLevel, counters, now }: SimulateDiningInput,
): Promise<DiningSimulationResult> {
  const [state, waiters] = await Promise.all([
    loadDiningState(deps.states, playerId),
    deps.waiters.countByPlayer(playerId),
  ]);

  const result = simulateDining({
    fromMs: state.lastSimulatedAt.getTime(),
    toMs: now.getTime(),
    reputation: state.reputation,
    streakMinutes: state.starVisit.streakMinutes,
    arrivalCarry: state.arrivalCarry,
    customersServedTotal: state.customersServedTotal,
    seats,
    decorPoints,
    comfortLevel,
    waiters,
    counters,
  });

  await deps.states.save(
    {
      ...state,
      reputation: result.reputation,
      starVisit: { ...state.starVisit, streakMinutes: result.streakMinutes },
      arrivalCarry: result.arrivalCarry,
      lastSimulatedAt: new Date(result.simulatedUntilMs),
      customersServedTotal: state.customersServedTotal + result.customersServed,
    },
    now,
  );
  return result;
}
