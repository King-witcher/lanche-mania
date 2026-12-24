import { findRecipe, maxWaitersForLevel, type Recipe, type Resident, WAITERS } from "@/modules/catalog";
import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import { ALWAYS_OPEN, customersPerHour, type DiningView, MAX_REPUTATION, NO_STAR_VISIT } from "@/modules/dining/client";
import type { CounterView, KitchenView, StoveView } from "@/modules/kitchen/client";
import { HOUR, stableRoll } from "@/shared/kernel";
import { hallCapacityOf } from "../hall-capacity";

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

/** Always open, with 5 stars and the whole team of that level. The total of customers grows at the pace the room deserves. */
export function residentDining(resident: Resident, cafe: CafeView, nowMs: number): DiningView & { customersPerHour: number } {
  const hall: DiningView = {
    opening: ALWAYS_OPEN,
    reputation: MAX_REPUTATION,
    starVisit: NO_STAR_VISIT,
    waiters: WAITERS.slice(0, maxWaitersForLevel(resident.level)).map(({ key, name }) => ({ id: key, name })),
    // Past the grand opening, whatever the pace.
    customersServedTotal: Number.MAX_SAFE_INTEGER,
    customersMissedTotal: 0,
    lastSimulatedAt: nowMs,
  };
  const pace = customersPerHour(hallCapacityOf(cafe, hall, nowMs));
  return { ...hall, customersPerHour: pace, customersServedTotal: Math.floor((nowMs / HOUR) * pace) };
}
