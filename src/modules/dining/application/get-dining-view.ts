import { loadDiningState } from "./load-state";
import type { DiningDeps, DiningState, Waiter } from "./ports";
import type { DiningView } from "./views";

export async function getDiningView(deps: DiningDeps, playerId: string): Promise<DiningView> {
  const [state, waiters] = await Promise.all([
    loadDiningState(deps.states, playerId),
    deps.waiters.listByPlayer(playerId),
  ]);
  return toDiningView(state, waiters);
}

export function toDiningView(state: DiningState, waiters: readonly Waiter[]): DiningView {
  return {
    reputation: state.reputation,
    starVisit: state.starVisit,
    waiters: waiters.map(({ id, name }) => ({ id, name })),
    customersServedTotal: state.customersServedTotal,
    lastSimulatedAt: state.lastSimulatedAt.getTime(),
  };
}
