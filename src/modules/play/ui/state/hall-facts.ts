import { customersPerHour, hallBreakdown, WARM_UP_MS, type HallBreakdown } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { hallCapacityOf } from "../../application/hall-capacity";
import { servingsOnCounters } from "../../application/servings";
import type { GameSnapshot } from "../../application/snapshot";

export type HallFacts = HallBreakdown & {
  servingsOnCounters: number;
  /** Customers per hour on an ordinary day, even while closed or just reopened. */
  usualFlow: number;
  /** How long the counters last at the usual flow (reopening, the current one is still growing); null when nobody comes. */
  foodLastsMs: number | null;
  isOpen: boolean;
  /** Set to close by itself when the counters run out. */
  closesWhenEmpty: boolean;
  /** Until the flow is back to the usual after reopening; 0 when it already is, or closed. */
  warmUpLeftMs: number;
};

/** An estimate that only changes when a serving is sold: whole minutes, no ticking seconds. */
export const foodLastsText = (foodLastsMs: number) => `~${formatDuration(Math.ceil(foodLastsMs / MINUTE) * MINUTE)}`;

/** The numbers behind "clientes/h", from the snapshot (same pure rules the server uses). */
export function hallFacts({ cafe, dining, kitchen, serverNow }: GameSnapshot): HallFacts {
  const capacity = hallCapacityOf(cafe, dining, serverNow);
  const breakdown = hallBreakdown(capacity);
  const { isOpen, reopenedAtMs, closesWhenEmpty } = dining.opening;
  const usualFlow = customersPerHour({ ...capacity, movement: 1, crowd: 1 });
  const servings = servingsOnCounters(kitchen);
  return {
    ...breakdown,
    servingsOnCounters: servings,
    usualFlow,
    foodLastsMs: isOpen && usualFlow > 0 ? (servings / usualFlow) * HOUR : null,
    isOpen,
    closesWhenEmpty,
    warmUpLeftMs: isOpen && reopenedAtMs !== null ? Math.max(0, reopenedAtMs + WARM_UP_MS - serverNow) : 0,
  };
}
