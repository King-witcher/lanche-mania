import type { RecipeKey } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";
import type { Dish } from "./dish";

/** Invariants: `servings === 0` exactly when `recipeKey === null`, and `seasonedServings === 0` exactly when `seasoningKey === null`. */
export type Counter = {
  id: string;
  recipeKey: RecipeKey | null;
  servings: number;
  pricePerServing: number;
  filledAt: Date | null;
  /** The seasoning the player put here (GDD §4): one kind at a time. */
  seasoningKey: string | null;
  /** How many of the servings it covers. */
  seasonedServings: number;
};

export function emptyCounter(id: string): Counter {
  return { id, recipeKey: null, servings: 0, pricePerServing: 0, filledAt: null, seasoningKey: null, seasonedServings: 0 };
}

export function isCounterEmpty(counter: Counter): boolean {
  return counter.servings === 0;
}

/** A counter holds one kind of dish: it takes a dish if empty or same recipe. */
export function canAccept(counter: Counter, dish: Dish): boolean {
  return isCounterEmpty(counter) || counter.recipeKey === dish.recipeKey;
}

/** The new servings come without seasoning, even next to seasoned ones. */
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

/** `first`: which servings leave first, the seasoned or the plain ones. */
export function takeServings(counter: Counter, count: number, first: "seasoned" | "plain"): Counter {
  ensure(Number.isInteger(count) && count > 0, "kitchen.invalid_servings", { count });
  ensure(count <= counter.servings, "kitchen.not_enough_servings", {
    counterId: counter.id,
    available: counter.servings,
    requested: count,
  });
  const servings = counter.servings - count;
  if (servings === 0) return emptyCounter(counter.id);

  const seasonedServings =
    first === "seasoned" ? Math.max(0, counter.seasonedServings - count) : Math.min(counter.seasonedServings, servings);
  return { ...counter, servings, seasonedServings, seasoningKey: seasonedServings === 0 ? null : counter.seasoningKey };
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
