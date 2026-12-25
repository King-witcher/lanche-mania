import { customersPerHour, hallBreakdown, type HallBreakdown } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { hallCapacityOf } from "../../application/hall-capacity";
import { dishesOnCounters, servingsOnCounters } from "../../application/servings";
import type { GameSnapshot } from "../../application/snapshot";

export type HallFacts = HallBreakdown & {
  servingsOnCounters: number;
  /** How many different dishes there are to choose from: what the rating looks at. */
  dishesOnCounters: number;
  /** Customers per hour right now: nobody comes while the counters are empty, whatever `flow` says. */
  comingPerHour: number;
  /** Customers per hour on an ordinary day, with food on the counters. */
  usualFlow: number;
  /** How long the counters last at the usual flow; null when nobody would come. */
  foodLastsMs: number | null;
};

/** An estimate that only changes when a serving is sold: whole minutes, no ticking seconds. */
export const foodLastsText = (foodLastsMs: number) => `~${formatDuration(Math.ceil(foodLastsMs / MINUTE) * MINUTE)}`;

/** The numbers behind "clientes/h", from the snapshot (same pure rules the server uses). */
export function hallFacts({ cafe, dining, kitchen }: Pick<GameSnapshot, "cafe" | "dining" | "kitchen">): HallFacts {
  const capacity = hallCapacityOf(cafe, dining);
  const breakdown = hallBreakdown(capacity);
  const usualFlow = customersPerHour({ ...capacity, crowd: 1 });
  const servings = servingsOnCounters(kitchen);
  return {
    ...breakdown,
    servingsOnCounters: servings,
    dishesOnCounters: dishesOnCounters(kitchen),
    comingPerHour: servings > 0 ? breakdown.flow : 0,
    usualFlow,
    foodLastsMs: usualFlow > 0 ? (servings / usualFlow) * HOUR : null,
  };
}
