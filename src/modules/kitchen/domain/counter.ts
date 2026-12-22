import type { RecipeKey } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";
import type { Dish } from "./dish";

/** Invariant: `servings === 0` exactly when `recipeKey === null`. */
export type Counter = {
  id: string;
  recipeKey: RecipeKey | null;
  servings: number;
  pricePerServing: number;
  filledAt: Date | null;
};

export function emptyCounter(id: string): Counter {
  return { id, recipeKey: null, servings: 0, pricePerServing: 0, filledAt: null };
}

export function isCounterEmpty(counter: Counter): boolean {
  return counter.servings === 0;
}

/** A counter holds one kind of dish: it takes a dish if empty or same recipe. */
export function canAccept(counter: Counter, dish: Dish): boolean {
  return isCounterEmpty(counter) || counter.recipeKey === dish.recipeKey;
}

export function addDish(counter: Counter, dish: Dish, now: Date): Counter {
  ensure(canAccept(counter, dish), "kitchen.counter_occupied", { counterId: counter.id });
  return {
    ...counter,
    recipeKey: dish.recipeKey,
    servings: counter.servings + dish.servings,
    pricePerServing: dish.pricePerServing,
    filledAt: isCounterEmpty(counter) ? now : counter.filledAt,
  };
}

export function takeServings(counter: Counter, count: number): Counter {
  ensure(Number.isInteger(count) && count > 0, "kitchen.invalid_servings", { count });
  ensure(count <= counter.servings, "kitchen.not_enough_servings", {
    counterId: counter.id,
    available: counter.servings,
    requested: count,
  });
  const servings = counter.servings - count;
  return servings === 0 ? emptyCounter(counter.id) : { ...counter, servings };
}

/** Throws away every serving on the counter. Nothing is refunded. */
export function discardServings(counter: Counter): Counter {
  ensure(!isCounterEmpty(counter), "kitchen.counter_empty", { counterId: counter.id });
  return emptyCounter(counter.id);
}

type CounterContent = Pick<Counter, "recipeKey" | "servings">;

/** Stacking on a counter with the same dish beats opening an empty one. */
function findCounterFor<T extends CounterContent>(counters: readonly T[], recipeKey: RecipeKey): T | undefined {
  return (
    counters.find((c) => c.servings > 0 && c.recipeKey === recipeKey) ?? counters.find((c) => c.servings === 0)
  );
}

/** Also used by the client, to explain why a ready dish cannot be served. */
export function hasCounterFor(counters: readonly CounterContent[], recipeKey: RecipeKey): boolean {
  return findCounterFor(counters, recipeKey) !== undefined;
}

export function chooseCounterFor(counters: readonly Counter[], dish: Dish): Counter {
  const target = findCounterFor(counters, dish.recipeKey);
  if (!target) throw new DomainError("kitchen.no_counter_available");
  return target;
}
