import { seating, type CafeView, type SeatProblem } from "@/modules/cafe/client";
import { hallBreakdown, type DiningView, type HallBreakdown, type HallCapacity } from "@/modules/dining/client";
import { HOUR } from "@/shared/kernel";
import type { GameSnapshot } from "../../application/snapshot";

export type HallFacts = HallBreakdown & {
  chairs: number;
  /** Chairs that are not seats, by reason. */
  chairProblems: Record<SeatProblem, number>;
  servingsOnCounters: number;
  /** How long the counters last at the current flow; null when nobody comes. */
  foodLastsMs: number | null;
};

/** The hall inputs of the dining rules, read from the café and dining views. */
export function hallCapacityOf(cafe: CafeView, dining: Pick<DiningView, "reputation" | "waiters">): HallCapacity {
  return { seats: cafe.seats, reputation: dining.reputation, decorScore: cafe.decorScore, waiters: dining.waiters.length };
}

/** The numbers behind "clientes/h", from the snapshot (same pure rules the server uses). */
export function hallFacts({ cafe, dining, kitchen }: GameSnapshot): HallFacts {
  const breakdown = hallBreakdown(hallCapacityOf(cafe, dining));
  const chairStatuses = [...seating(cafe).chairs.values()];
  const chairProblems: Record<SeatProblem, number> = { no_table: 0, not_facing: 0, no_access: 0 };
  for (const status of chairStatuses) if (!status.seat) chairProblems[status.problem] += 1;
  const servingsOnCounters = kitchen.counters.reduce((sum, counter) => sum + counter.servings, 0);
  return {
    ...breakdown,
    chairs: chairStatuses.length,
    chairProblems,
    servingsOnCounters,
    foodLastsMs: breakdown.flow > 0 ? (servingsOnCounters / breakdown.flow) * HOUR : null,
  };
}
