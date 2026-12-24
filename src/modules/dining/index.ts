import "server-only";
import type { Db } from "@/shared/db";
import { getDiningView } from "./application/get-dining-view";
import { getOpening } from "./application/get-opening";
import { hireWaiter, type HireWaiterInput } from "./application/hire-waiter";
import { initDining, type InitDiningInput } from "./application/init-dining";
import { listLastActive } from "./application/list-last-active";
import { receiveRating, type ReceiveRatingInput } from "./application/receive-rating";
import { receiveStarVisit, type ReceiveStarVisitInput } from "./application/receive-star-visit";
import { scheduleClosing, type ScheduleClosingInput } from "./application/schedule-closing";
import { setOpen, type SetOpenInput } from "./application/set-open";
import { simulateDiningUntil, type SimulateDiningInput } from "./application/simulate-dining";
import { SqlDiningStateRepository } from "./infrastructure/sql-dining-state-repository";
import { SqlWaiterRepository } from "./infrastructure/sql-waiter-repository";

/** Server API of the dining hall. Pass the open transaction as `db`. */
export function dining(db: Db) {
  const deps = {
    states: new SqlDiningStateRepository(db),
    waiters: new SqlWaiterRepository(db),
  };
  return {
    initDining: (input: InitDiningInput) => initDining(deps, input),
    simulate: (input: SimulateDiningInput) => simulateDiningUntil(deps, input),
    setOpen: (input: SetOpenInput) => setOpen(deps, input),
    scheduleClosing: (input: ScheduleClosingInput) => scheduleClosing(deps, input),
    receiveRating: (input: ReceiveRatingInput) => receiveRating(deps, input),
    receiveStarVisit: (input: ReceiveStarVisitInput) => receiveStarVisit(deps, input),
    hireWaiter: (input: HireWaiterInput) => hireWaiter(deps, input),
    listLastActive: (playerIds: readonly string[]) => listLastActive(deps, playerIds),
    getOpening: (playerId: string) => getOpening(deps, playerId),
    getDiningView: (playerId: string) => getDiningView(deps, playerId),
  };
}

export type DiningApi = ReturnType<typeof dining>;
export type { InitDiningInput, SimulateDiningInput, SetOpenInput, ScheduleClosingInput, ReceiveRatingInput, ReceiveStarVisitInput, HireWaiterInput };
export type { HireWaiterResult } from "./application/hire-waiter";
export type { LastActive } from "./application/ports";
export type { DiningView, WaiterView } from "./application/views";
export type {
  ClosingReason,
  CounterConsumption,
  CounterSupply,
  DiningSimulationResult,
} from "./domain/simulate";
export { DiningError, type DiningErrorCode } from "./domain/errors";
