import { type KitchenView, stoveStatusAt } from "@/modules/kitchen/client";
import { HOUR } from "@/shared/kernel";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { hallFacts } from "../state/hall-facts";
import { type NextServing, nextServing } from "./next-serving";

/** `endsAt`: an estimate at the usual flow; null when nobody would come. */
export type FoodOnCounters = { servings: number; endsAt: number | null };

/** What decides when to come back to the kitchen. All in moments, not in time left: it only changes when something happens. */
export type KitchenTimes = {
  next: NextServing;
  food: FoodOnCounters;
  /** The first dish on a stove to spoil, ready or not; null with nothing there. */
  firstSpoilsAt: number | null;
  /** Dishes already spoiled, to clean. */
  spoiled: number;
};

/** Counts from the time of the snapshot, not from now: the food only goes down when the server says so. */
export function foodOnCounters(snapshot: Pick<GameSnapshot, "cafe" | "dining" | "kitchen" | "serverNow">): FoodOnCounters {
  const { servingsOnCounters, foodLastsMs } = hallFacts(snapshot);
  return { servings: servingsOnCounters, endsAt: foodLastsMs === null ? null : snapshot.serverNow + foodLastsMs };
}

export function kitchenTimesAt(kitchen: KitchenView, food: FoodOnCounters, nowMs: number): KitchenTimes {
  const statuses = kitchen.stoves.map((stove) => ({ stove, status: stoveStatusAt(stove, nowMs) }));
  const spoilTimes = statuses.flatMap(({ stove, status }) =>
    (status === "cooking" || status === "ready") && stove.spoilsAt !== null ? [stove.spoilsAt] : [],
  );
  return {
    next: nextServing(kitchen, nowMs),
    food,
    firstSpoilsAt: spoilTimes.length > 0 ? Math.min(...spoilTimes) : null,
    spoiled: statuses.filter(({ status }) => status === "spoiled").length,
  };
}

/** Less than the time any dish waits on the stove once ready: only one that is already waiting gets here. */
const SPOILS_SOON_MS = 2 * HOUR;

export const spoilsSoon = ({ firstSpoilsAt }: Pick<KitchenTimes, "firstSpoilsAt">, nowMs: number): boolean =>
  firstSpoilsAt !== null && firstSpoilsAt - nowMs < SPOILS_SOON_MS;
