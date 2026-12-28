import { openEvents } from "@/modules/catalog";
import type { EventDish } from "@/modules/kitchen/client";
import { lastDayOf } from "./shop/event-dates";

/** The dishes of the events going on, with the last day to cook them. */
export const eventDishesAt = (nowMs: number): EventDish[] =>
  openEvents(nowMs).flatMap((event) => event.recipes.map((recipe) => ({ recipe, icon: event.icon, until: lastDayOf(event) })));
