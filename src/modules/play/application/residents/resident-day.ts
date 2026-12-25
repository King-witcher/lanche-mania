import { findRecipe, maxWaitersForLevel, type Recipe, type Resident, WAITERS } from "@/modules/catalog";
import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import { customersPerHour, type DiningView, menuReputation, NO_STAR_VISIT } from "@/modules/dining/client";
import type { CounterView, KitchenView, StoveView } from "@/modules/kitchen/client";
import { HOUR, stableRoll } from "@/shared/kernel";
import { hallCapacityOf } from "../hall-capacity";
import { dishesOnCounters } from "../servings";

/**
 * What goes on in a resident's café (GDD §12). Nothing is simulated or saved:
 * it all comes out of the clock, so everybody sees the same, the counters are
 * always full and no dish is ever left to spoil.
 */
export function residentKitchen(resident: Resident, items: readonly PlacedItemView[], nowMs: number): KitchenView {
  const menu = resident.menu.flatMap((key) => findRecipe(key) ?? []);
  const dishOf = (i: number): Recipe => menu[i % menu.length];
  const ofKind = (kind: PlacedItemView["kind"]) => items.filter((item) => item.kind === kind);
  return {
    stoves: ofKind("stove").map(({ id }, i) => cooking(id, dishOf(i), nowMs)),
    counters: ofKind("counter").map(({ id }, i) => full(id, dishOf(i))),
  };
}

/** One batch right after the other, each stove at its own point of the way. */
function cooking(id: string, { key, cookMs, freshMs }: Recipe, nowMs: number): StoveView {
  const lead = Math.floor(stableRoll(id) * cookMs);
  const cookingStartedAt = Math.floor((nowMs + lead) / cookMs) * cookMs - lead;
  const readyAt = cookingStartedAt + cookMs;
  return { id, recipeKey: key, cookingStartedAt, readyAt, spoilsAt: readyAt + freshMs, potionKey: null };
}

const full = (id: string, { key, servings, pricePerServing }: Recipe): CounterView => ({
  id,
  recipeKey: key,
  servings,
  pricePerServing,
  filledAt: null,
  seasoningKey: null,
  seasonedServings: 0,
});

/** What their menu deserves, like any other café: the counters never run out, so it never changes. */
export const residentReputation = (kitchen: KitchenView): number => menuReputation(dishesOnCounters(kitchen));

/** Always busy, with the whole team of that level. The total of customers grows at the pace the café deserves. */
export function residentDining(resident: Resident, cafe: CafeView, kitchen: KitchenView, nowMs: number): DiningView & { customersPerHour: number } {
  const hall: DiningView = {
    reputation: residentReputation(kitchen),
    starVisit: NO_STAR_VISIT,
    waiters: WAITERS.slice(0, maxWaitersForLevel(resident.level)).map(({ key, name }) => ({ id: key, name })),
    // Past the grand opening, whatever the pace.
    customersServedTotal: Number.MAX_SAFE_INTEGER,
    lastSimulatedAt: nowMs,
  };
  const pace = customersPerHour(hallCapacityOf(cafe, hall));
  return { ...hall, customersPerHour: pace, customersServedTotal: Math.floor((nowMs / HOUR) * pace) };
}
