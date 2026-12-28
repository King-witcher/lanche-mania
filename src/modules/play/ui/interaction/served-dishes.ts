import type { RecipeKey } from "@/modules/catalog";
import { counterFor, type KitchenView, type StoveView, stoveStatusAt } from "@/modules/kitchen/client";

/** A stove the player emptied, and the server has not answered yet: its dish goes to a counter. */
export type EmptiedStove = {
  stoveId: string;
  recipeKey: RecipeKey;
  /** Tells this batch from the next one of the same dish. */
  readyAt: number;
  servings: number;
};

/** With a ready dish: what a click or a sweep may empty. */
export const canEmpty = (stove: StoveView, nowMs: number): boolean => stoveStatusAt(stove, nowMs) === "ready";

const EMPTY = { recipeKey: null, cookingStartedAt: null, readyAt: null, potionKey: null };

/** As if the dishes were already on the counters: the next one finds its place, and the stove is free. */
export function withEmptiedStoves(kitchen: KitchenView, emptied: readonly EmptiedStove[]): KitchenView {
  return emptied.reduce((view, { stoveId, recipeKey, readyAt, servings }) => {
    const stove = view.stoves.find(({ id }) => id === stoveId);
    // The snapshot after it may arrive just before it leaves the queue.
    if (stove?.recipeKey !== recipeKey || stove.readyAt !== readyAt) return view;
    const stoves = view.stoves.map((s): StoveView => (s === stove ? { ...s, ...EMPTY } : s));
    const counter = counterFor(view.counters, recipeKey);
    if (!counter) return { stoves, counters: view.counters };
    const counters = view.counters.map((c) => (c === counter ? { ...c, recipeKey, servings: c.servings + servings } : c));
    return { stoves, counters };
  }, kitchen);
}
