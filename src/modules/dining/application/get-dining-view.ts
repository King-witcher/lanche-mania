import { loadDiningState } from "./load-state";
import type { DiningDeps } from "./ports";
import type { DiningView } from "./views";

export async function getDiningView(deps: DiningDeps, playerId: string): Promise<DiningView> {
  const [state, waiters] = await Promise.all([
    loadDiningState(deps.states, playerId),
    deps.waiters.listByPlayer(playerId),
  ]);
  return {
    opening: state.opening,
    reputation: state.reputation,
    starVisit: state.starVisit,
    waiters: waiters.map(({ id, name }) => ({ id, name })),
    customersServedTotal: state.customersServedTotal,
    customersMissedTotal: state.customersMissedTotal,
    lastSimulatedAt: state.lastSimulatedAt.getTime(),
  };
}
