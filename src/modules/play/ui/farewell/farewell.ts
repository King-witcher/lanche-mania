import { stoveStatusAt } from "@/modules/kitchen/client";
import { MINUTE } from "@/shared/kernel";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { foodOnCounters, type KitchenTimes, kitchenTimesAt } from "../kitchen-times/kitchen-times";

/** With a dish about to be ready, the player is still cooking: nobody says goodbye to them. */
const WORTH_LEAVING_MS = 15 * MINUTE;

export type Farewell = {
  /** When the last stove was filled: one goodbye for each time the kitchen fills up. */
  filledAt: number;
  times: KitchenTimes;
  /** Whether there is food to sell until the next dish. */
  foodLasts: boolean;
};

/** The kitchen has nothing left to ask for: every stove is cooking, and will be for a while. Null otherwise. */
export function farewellAt(snapshot: Pick<GameSnapshot, "cafe" | "dining" | "kitchen" | "serverNow">, nowMs: number): Farewell | null {
  const { kitchen } = snapshot;
  if (kitchen.stoves.length === 0 || kitchen.stoves.some((stove) => stoveStatusAt(stove, nowMs) !== "cooking")) return null;
  const times = kitchenTimesAt(kitchen, foodOnCounters(snapshot), nowMs);
  const { next, food } = times;
  if (next.kind !== "at" || next.at - nowMs < WORTH_LEAVING_MS) return null;
  return {
    filledAt: Math.max(...kitchen.stoves.map(({ cookingStartedAt }) => cookingStartedAt ?? 0)),
    times,
    foodLasts: food.servings > 0 && (food.endsAt === null || food.endsAt >= next.at),
  };
}
