import { STARTING_STATE } from "@/modules/catalog";
import { ALWAYS_OPEN } from "../domain/opening";
import { NO_STAR_VISIT } from "../domain/star-visit";
import { waiterNameFor } from "../domain/waiters";
import type { DiningDeps } from "./ports";

export type InitDiningInput = { playerId: string; now: Date };

/** Idempotent: a player who already has a dining hall is left untouched. */
export async function initDining(deps: DiningDeps, { playerId, now }: InitDiningInput): Promise<void> {
  const created = await deps.states.insertIfAbsent(
    {
      playerId,
      opening: ALWAYS_OPEN,
      reputation: STARTING_STATE.reputation,
      reputationFloor: null,
      starVisit: NO_STAR_VISIT,
      arrivalCarry: 0,
      lastSimulatedAt: now,
      customersServedTotal: 0,
      customersMissedTotal: 0,
    },
    now,
  );
  if (!created) return;

  for (let i = 0; i < STARTING_STATE.waiters; i++) {
    await deps.waiters.add({ playerId, name: waiterNameFor(i), hiredAt: now });
  }
}
