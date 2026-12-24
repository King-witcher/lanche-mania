import { seatSpots } from "@/modules/cafe/client";
import type { Mess } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { messIdOf } from "../scene/types";
import { takesHelpAt } from "./stove-help";

/** `clean`: a stove. `tidy`: a mess on the floor or on a table. `order`: one serving from that counter, brought to the table. `look`: nothing to do there, only see what it is. */
export type VisitClick = "clean" | "tidy" | "order" | "sit" | "look";

type ClickedCafe = Pick<VisitSnapshot, "cafe" | "kitchen" | "messes" | "allowance" | "host">;

/** What a click on a piece of the neighbor's café does; the tooltip under the mouse says the same. */
export function visitClick(itemId: string, snapshot: ClickedCafe, nowMs: number): VisitClick {
  const { cafe, kitchen, host } = snapshot;
  if (messOf(itemId, snapshot)) return "tidy";
  const stove = kitchen.stoves.find(({ id }) => id === itemId);
  if (stove) return takesHelpAt(stove, nowMs) ? "clean" : "look";
  const counter = kitchen.counters.find(({ id }) => id === itemId);
  if (counter) return !host.isResident && counter.recipeKey && counter.servings > 0 ? "order" : "look";
  return seatSpots(cafe).some(({ chairId, tableId }) => chairId === itemId || tableId === itemId) ? "sit" : "look";
}

/** The mess a click there cleans. With no helps left, a table is only a place to sit again. */
export function messOf(itemId: string, { messes, allowance }: Pick<VisitSnapshot, "messes" | "allowance">): Mess | undefined {
  return messes.find((mess) => (mess.on === "floor" ? messIdOf(mess) === itemId : mess.tableId === itemId && allowance.helpsLeft > 0));
}
