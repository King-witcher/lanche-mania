import type { RecipeKey } from "@/modules/catalog";
import type { Counter } from "../domain/counter";
import type { Stove } from "../domain/stove";

/** Serializable stove state for the client. Timestamps are ms epoch. */
export type StoveView = {
  id: string;
  recipeKey: RecipeKey | null;
  prepStepsDone: number;
  cookingStartedAt: number | null;
  readyAt: number | null;
  spoilsAt: number | null;
};

export type CounterView = {
  id: string;
  recipeKey: RecipeKey | null;
  servings: number;
  pricePerServing: number;
  filledAt: number | null;
};

export type KitchenView = { stoves: StoveView[]; counters: CounterView[] };

const toMs = (date: Date | null): number | null => date?.getTime() ?? null;

export function toStoveView(stove: Stove): StoveView {
  return {
    id: stove.id,
    recipeKey: stove.recipeKey,
    prepStepsDone: stove.prepStepsDone,
    cookingStartedAt: toMs(stove.cookingStartedAt),
    readyAt: toMs(stove.readyAt),
    spoilsAt: toMs(stove.spoilsAt),
  };
}

export function toCounterView(counter: Counter): CounterView {
  return {
    id: counter.id,
    recipeKey: counter.recipeKey,
    servings: counter.servings,
    pricePerServing: counter.pricePerServing,
    filledAt: toMs(counter.filledAt),
  };
}
