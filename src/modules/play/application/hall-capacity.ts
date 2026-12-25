import type { CafeView } from "@/modules/cafe/client";
import { crowdAt, type DiningView, type HallCapacity } from "@/modules/dining/client";

/** The hall inputs of the dining rules, read from the café and dining views. Pure and client-safe. */
export function hallCapacityOf(
  { seats, decor, comfortLevel }: Pick<CafeView, "seats" | "decor" | "comfortLevel">,
  { reputation, waiters, customersServedTotal }: Pick<DiningView, "reputation" | "waiters" | "customersServedTotal">,
): HallCapacity {
  return { seats, waiters: waiters.length, reputation, decorPoints: decor.points, comfortLevel, crowd: crowdAt(customersServedTotal) };
}
