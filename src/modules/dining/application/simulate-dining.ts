import { openOrClose } from "../domain/opening";
import { simulateDining, type CounterSupply, type DiningSimulationResult } from "../domain/simulate";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";

export type SimulateDiningInput = {
  playerId: string;
  seats: number;
  decorScore: number;
  counters: readonly CounterSupply[];
  now: Date;
};

/**
 * Advances the hall from the last simulation up to `now` and persists the
 * hall's own state. The caller (play) applies `consumption` to the counters
 * and credits `coinsEarned`.
 */
export async function simulateDiningUntil(
  deps: DiningDeps,
  { playerId, seats, decorScore, counters, now }: SimulateDiningInput,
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
    arrivalCarry: state.arrivalCarry,
    seats,
    decorScore,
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
      arrivalCarry: result.arrivalCarry,
      lastSimulatedAt: new Date(result.simulatedUntilMs),
      customersServedTotal: state.customersServedTotal + result.customersServed,
      customersMissedTotal: state.customersMissedTotal + result.customersMissed,
      coinsEarnedTotal: state.coinsEarnedTotal + result.coinsEarned,
    },
    now,
  );
  return result;
}
