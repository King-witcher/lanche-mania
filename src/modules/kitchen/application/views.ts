import type { RecipeKey } from "@/modules/catalog";
import type { Counter } from "../domain/counter";
import type { Stove } from "../domain/stove";

/** Serializable stove state for the client. Timestamps are ms epoch. */
export type StoveView = {
  id: string;
  recipeKey: RecipeKey | null;
  cookingStartedAt: number | null;
  readyAt: number | null;
  spoilsAt: number | null;
  /** The potion already used on this batch. */
  potionKey: string | null;
};

export type CounterView = {
  id: string;
  recipeKey: RecipeKey | null;
  servings: number;
  pricePerServing: number;
  filledAt: number | null;
  /** The seasoning on it and how many of the servings it covers; null and 0 without one. */
  seasoningKey: string | null;
  seasonedServings: number;
};

export type KitchenView = { stoves: StoveView[]; counters: CounterView[] };

const toMs = (date: Date | null): number | null => date?.getTime() ?? null;

export function toStoveView(stove: Stove): StoveView {
  return {
    id: stove.id,
    recipeKey: stove.recipeKey,
    cookingStartedAt: toMs(stove.cookingStartedAt),
    readyAt: toMs(stove.readyAt),
    spoilsAt: toMs(stove.spoilsAt),
    potionKey: stove.potionKey,
  };
}

export function toCounterView(counter: Counter): CounterView {
  return {
    id: counter.id,
    recipeKey: counter.recipeKey,
    servings: counter.servings,
    pricePerServing: counter.pricePerServing,
    filledAt: toMs(counter.filledAt),
    seasoningKey: counter.seasoningKey,
    seasonedServings: counter.seasonedServings,
  };
}

export function toKitchenView(stoves: readonly Stove[], counters: readonly Counter[]): KitchenView {
  return { stoves: stoves.map(toStoveView), counters: counters.map(toCounterView) };
}
