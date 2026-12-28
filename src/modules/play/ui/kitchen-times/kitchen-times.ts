import type { KitchenView } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { hallFacts } from "../state/hall-facts";
import { type NextServing, nextServing } from "./next-serving";

/** `endsAt`: an estimate at the usual flow; null when nobody would come. */
export type FoodOnCounters = { servings: number; endsAt: number | null };

/** What decides when to come back to the kitchen. All in moments, not in time left: it only changes when something happens. */
export type KitchenTimes = {
  next: NextServing;
  food: FoodOnCounters;
};

/** Counts from the time of the snapshot, not from now: the food only goes down when the server says so. */
export function foodOnCounters(snapshot: Pick<GameSnapshot, "cafe" | "dining" | "kitchen" | "serverNow">): FoodOnCounters {
  const { servingsOnCounters, foodLastsMs } = hallFacts(snapshot);
  return { servings: servingsOnCounters, endsAt: foodLastsMs === null ? null : snapshot.serverNow + foodLastsMs };
}

export const kitchenTimesAt = (kitchen: KitchenView, food: FoodOnCounters, nowMs: number): KitchenTimes => ({ next: nextServing(kitchen, nowMs), food });
