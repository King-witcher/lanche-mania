import { seating, type SeatProblem } from "@/modules/cafe/client";
import { customersPerHour, hallBreakdown, WARM_UP_MS, type HallBreakdown } from "@/modules/dining/client";
import { HOUR } from "@/shared/kernel";
import { hallCapacityOf } from "../../application/hall-capacity";
import { servingsOnCounters } from "../../application/servings";
import type { GameSnapshot } from "../../application/snapshot";

export type HallFacts = HallBreakdown & {
  chairs: number;
  /** Chairs that are not seats, by reason. */
  chairProblems: Record<SeatProblem, number>;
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

/** The numbers behind "clientes/h", from the snapshot (same pure rules the server uses). */
export function hallFacts({ cafe, dining, kitchen, serverNow }: GameSnapshot): HallFacts {
  const capacity = hallCapacityOf(cafe, dining, serverNow);
  const breakdown = hallBreakdown(capacity);
  const { isOpen, reopenedAtMs, closesWhenEmpty } = dining.opening;
  const usualFlow = customersPerHour({ ...capacity, movement: 1 });
  const chairStatuses = [...seating(cafe).chairs.values()];
  const chairProblems: Record<SeatProblem, number> = { no_table: 0, not_facing: 0, no_access: 0 };
  for (const status of chairStatuses) if (!status.seat) chairProblems[status.problem] += 1;
  const servings = servingsOnCounters(kitchen);
  return {
    ...breakdown,
    chairs: chairStatuses.length,
    chairProblems,
    servingsOnCounters: servings,
    usualFlow,
    foodLastsMs: isOpen && usualFlow > 0 ? (servings / usualFlow) * HOUR : null,
    isOpen,
    closesWhenEmpty,
    warmUpLeftMs: isOpen && reopenedAtMs !== null ? Math.max(0, reopenedAtMs + WARM_UP_MS - serverNow) : 0,
  };
}
