import "server-only";
import type { Db } from "@/shared/db";
import { getDiningView } from "./application/get-dining-view";
import { hireWaiter, type HireWaiterInput } from "./application/hire-waiter";
import { initDining, type InitDiningInput } from "./application/init-dining";
import { listLastActive } from "./application/list-last-active";
import type { DiningDeps } from "./application/ports";
import { previewSimulation, type PreviewSimulationInput } from "./application/preview-simulation";
import { receiveRating, type ReceiveRatingInput } from "./application/receive-rating";
import { receiveStarVisit, type ReceiveStarVisitInput } from "./application/receive-star-visit";
import { SqlDiningStateRepository } from "./infrastructure/sql-dining-state-repository";
import { SqlWaiterRepository } from "./infrastructure/sql-waiter-repository";

/** Server API of the dining hall. Pass the open transaction as `db`. */
export function dining(db: Db) {
  return diningOver({ states: new SqlDiningStateRepository(db), waiters: new SqlWaiterRepository(db) });
}

/** The same API over any repositories: the tests of `play` keep them in memory. */
export function diningOver(deps: DiningDeps) {
  return {
    initDining: (input: InitDiningInput) => initDining(deps, input),
    previewSimulation: (input: PreviewSimulationInput) => previewSimulation(deps, input),
    receiveRating: (input: ReceiveRatingInput) => receiveRating(deps, input),
    receiveStarVisit: (input: ReceiveStarVisitInput) => receiveStarVisit(deps, input),
    hireWaiter: (input: HireWaiterInput) => hireWaiter(deps, input),
    listLastActive: (playerIds: readonly string[]) => listLastActive(deps, playerIds),
    getDiningView: (playerId: string) => getDiningView(deps, playerId),
  };
}

export type DiningApi = ReturnType<typeof dining>;
export type { InitDiningInput, PreviewSimulationInput, ReceiveRatingInput, ReceiveStarVisitInput, HireWaiterInput };
export type { HireWaiterResult } from "./application/hire-waiter";
export type { SimulationPreview } from "./application/preview-simulation";
export type { DiningDeps, DiningState, LastActive } from "./application/ports";
export type { DiningView, WaiterView } from "./application/views";
export type {
  CounterConsumption,
  CounterSupply,
  DiningSimulationResult,
} from "./domain/simulate";
export type { DiningErrorCode } from "./domain/errors";
