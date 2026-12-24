import { stationsIn, type CafeView } from "@/modules/cafe/client";
import { crowdAt, movementAt, type DiningView, type HallCapacity } from "@/modules/dining/client";

/** The hall inputs of the dining rules, read from the café and dining views. Pure and client-safe. */
export function hallCapacityOf(cafe: CafeView, dining: Pick<DiningView, "reputation" | "waiters" | "opening" | "customersServedTotal">, nowMs: number): HallCapacity {
  return {
    seats: cafe.seats,
    reputation: dining.reputation,
    decorScore: cafe.decorScore,
    waiters: dining.waiters.length,
    stations: stationsIn(cafe),
    movement: movementAt(dining.opening, nowMs),
    crowd: crowdAt(dining.customersServedTotal),
  };
}
