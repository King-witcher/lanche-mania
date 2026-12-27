import { simulateDining, type CounterSupply, type DiningSimulationResult } from "../domain/simulate";
import { toDiningView } from "./get-dining-view";
import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";
import type { DiningView } from "./views";

export type PreviewSimulationInput = {
  playerId: string;
  seats: number;
  /** See `PopularitySources`. */
  decorPoints: number;
  comfortLevel: number;
  counters: readonly CounterSupply[];
  now: Date;
};

export type SimulationPreview = {
  result: DiningSimulationResult;
  /** The hall as it is at `now`. */
  view: DiningView;
  save(): Promise<void>;
};

/**
 * What happened in the hall from the last simulation up to `now`. Nothing is written
 * before `save`, which needs the café lock: a visitor only looks. The caller (play)
 * applies `consumption` to the counters, and the kitchen tells what those servings were sold for.
 */
export async function previewSimulation(
  { states, waiters }: DiningDeps,
  { playerId, seats, decorPoints, comfortLevel, counters, now }: PreviewSimulationInput,
): Promise<SimulationPreview> {
  const [state, crew] = await Promise.all([loadDiningState(states, playerId), waiters.listByPlayer(playerId)]);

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
    waiters: crew.length,
    counters,
  });

  // Not a whole minute since the last time, as in most syncs: nothing happened, so there is nothing to save.
  if (result.simulatedUntilMs === state.lastSimulatedAt.getTime()) {
    return { result, view: toDiningView(state, crew), save: async () => {} };
  }

  const after = {
    ...state,
    reputation: result.reputation,
    starVisit: { ...state.starVisit, streakMinutes: result.streakMinutes },
    arrivalCarry: result.arrivalCarry,
    lastSimulatedAt: new Date(result.simulatedUntilMs),
    customersServedTotal: state.customersServedTotal + result.customersServed,
  };
  return { result, view: toDiningView(after, crew), save: () => states.save(after, now) };
}
