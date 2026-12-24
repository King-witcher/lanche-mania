import { seatSpots } from "@/modules/cafe/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { takesHelpAt } from "./stove-help";

/** `order`: one serving from that counter, brought to the table. `look`: nothing to do there, only see what it is. */
export type VisitClick = "clean" | "order" | "sit" | "look";

/** What a click on a piece of the neighbor's café does; the tooltip under the mouse says the same. */
export function visitClick(itemId: string, { cafe, kitchen }: Pick<VisitSnapshot, "cafe" | "kitchen">, nowMs: number): VisitClick {
  const stove = kitchen.stoves.find(({ id }) => id === itemId);
  if (stove) return takesHelpAt(stove, nowMs) ? "clean" : "look";
  const counter = kitchen.counters.find(({ id }) => id === itemId);
  if (counter) return counter.recipeKey && counter.servings > 0 ? "order" : "look";
  return seatSpots(cafe).some(({ chairId, tableId }) => chairId === itemId || tableId === itemId) ? "sit" : "look";
}
