import { openOrClose } from "../domain/opening";
import { simulateDining, type CounterSupply, type DiningSimulationResult } from "../domain/simulate";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type SimulateDiningInput = {
  playerId: string;
  seats: number;
  decorScore: number;
  /** See `HallCapacity`. */
  comfortLevel: number;
  counters: readonly CounterSupply[];
  /** See `DiningSimulationInput`. */
  forgivesNoFood: boolean;
  now: Date;
};

/**
 * Advances the hall from the last simulation up to `now` and persists the
 * hall's own state. The caller (play) applies `consumption` to the counters,
 * and the kitchen tells what those servings were sold for.
 */
export async function simulateDiningUntil(
  deps: DiningDeps,
  { playerId, seats, decorScore, comfortLevel, counters, forgivesNoFood, now }: SimulateDiningInput,
): Promise<DiningSimulationResult> {
  const [state, waiters] = await Promise.all([
    loadDiningState(deps.states, playerId),
    deps.waiters.countByPlayer(playerId),
  ]);

  const result = simulateDining({
    fromMs: state.lastSimulatedAt.getTime(),
    toMs: now.getTime(),
    reputation: state.reputation,
    reputationFloor: state.reputationFloor,
    streakMinutes: state.starVisit.streakMinutes,
    arrivalCarry: state.arrivalCarry,
    customersServedTotal: state.customersServedTotal,
    forgivesNoFood,
    seats,
    decorScore,
    comfortLevel,
    waiters,
    opening: state.opening,
    counters,
  });

  await deps.states.save(
    {
      ...state,
      opening: result.closedBecause ? openOrClose(state.opening, false, now.getTime()) : state.opening,
      reputation: result.reputation,
      reputationFloor: result.reputationFloor,
      starVisit: { ...state.starVisit, streakMinutes: result.streakMinutes },
      arrivalCarry: result.arrivalCarry,
      lastSimulatedAt: new Date(result.simulatedUntilMs),
      customersServedTotal: state.customersServedTotal + result.customersServed,
      customersMissedTotal: state.customersMissedTotal + result.customersMissed + result.customersForgiven,
    },
    now,
  );
  return result;
}
