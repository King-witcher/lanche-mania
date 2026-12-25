import { findRecipe, findSupply, seasoningBonus, type RecipeKey, type Seasoning, withTip } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";
import { takeServings, type Counter } from "./counter";

export function seasoningByKey(key: string): Seasoning {
  const seasoning = findSupply(key);
  if (seasoning?.kind !== "seasoning") throw new DomainError("kitchen.unknown_supply", undefined, { supplyKey: key });
  return seasoning;
}

type SeasonableCounter = Pick<Counter, "recipeKey" | "servings" | "seasoningKey" | "seasonedServings">;

const bonusFor = ({ recipeKey }: SeasonableCounter, seasoning: Seasoning): number => {
  const dish = recipeKey === null ? undefined : findRecipe(recipeKey);
  return dish ? seasoningBonus(seasoning, dish) : 0;
};

/** Coins more per serving if the player seasons this counter now; 0 when that cannot be done. Also used by the client. */
export function bonusIfSeasoned(counter: SeasonableCounter, seasoning: Seasoning): number {
  const isFull = counter.seasonedServings >= counter.servings;
  const hasOther = counter.seasoningKey !== null && counter.seasoningKey !== seasoning.key;
  return isFull || hasOther ? 0 : bonusFor(counter, seasoning);
}

/** The seasoning on the counter and what it adds to each serving it covers; null when there is none. Also used by the client. */
export function seasoningOn(counter: SeasonableCounter): { seasoning: Seasoning; bonus: number } | null {
  const seasoning = counter.seasoningKey === null ? undefined : findSupply(counter.seasoningKey);
  return seasoning?.kind === "seasoning" ? { seasoning, bonus: bonusFor(counter, seasoning) } : null;
}

/** Coins the customers leave for everything on the counter, tip included. Also used by the client. */
export function counterWorth(counter: SeasonableCounter & Pick<Counter, "pricePerServing">, tipFactor: number): number {
  const { servings, seasonedServings, pricePerServing } = counter;
  const paid = (price: number) => withTip({ pricePerServing: price, xpPerServing: 0 }, tipFactor).pricePerServing;
  return (servings - seasonedServings) * paid(pricePerServing) + seasonedServings * paid(pricePerServing + (seasoningOn(counter)?.bonus ?? 0));
}

/** How many servings still without seasoning the `available` ones cover. Also used by the client. */
export function servingsToSeason({ servings, seasonedServings }: SeasonableCounter, available: number): number {
  return Math.min(available, servings - seasonedServings);
}

/** Seasons every serving on the counter that has none, or as many as the `available` ones cover. */
export function season(counter: Counter, seasoning: Seasoning, available: number): { counter: Counter; used: number } {
  const { id: counterId, servings, seasonedServings, seasoningKey } = counter;
  ensure(servings > 0, "kitchen.counter_empty", { counterId });
  ensure(bonusFor(counter, seasoning) > 0, "kitchen.seasoning_does_not_fit", { counterId, seasoningKey: seasoning.key });
  ensure(seasoningKey === null || seasoningKey === seasoning.key, "kitchen.other_seasoning", { counterId, seasoningKey });
  ensure(seasonedServings < servings, "kitchen.already_seasoned", { counterId });
  ensure(available > 0, "kitchen.out_of_seasoning", { seasoningKey: seasoning.key });

  const used = servingsToSeason(counter, available);
  return { counter: { ...counter, seasoningKey: seasoning.key, seasonedServings: seasonedServings + used }, used };
}

export type SoldServings = { recipeKey: RecipeKey; servings: number; pricePerServing: number };

/** Sells to the customers, who get the seasoned servings first. A dish that was only partly seasoned comes as two sales. */
export function sellServings(counter: Counter, count: number): { counter: Counter; sales: SoldServings[] } {
  const { recipeKey, pricePerServing } = counter;
  if (recipeKey === null) throw new DomainError("kitchen.counter_empty", undefined, { counterId: counter.id });

  const after = takeServings(counter, count, "seasoned");
  const seasoned = counter.seasonedServings - after.seasonedServings;
  const bonus = seasoningOn(counter)?.bonus ?? 0;
  const sales = [
    { recipeKey, servings: seasoned, pricePerServing: pricePerServing + bonus },
    { recipeKey, servings: count - seasoned, pricePerServing },
  ];
  return { counter: after, sales: sales.filter(({ servings }) => servings > 0) };
}
