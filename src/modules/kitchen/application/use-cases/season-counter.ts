import { quantityOf, takeOut } from "../../domain/pantry";
import { season, seasoningByKey } from "../../domain/seasoning";
import { loadCounter } from "../load";
import type { KitchenDeps } from "../ports";

export type SeasonCounterInput = {
  playerId: string;
  counterId: string;
  seasoningKey: string;
  /** At most this many servings; null for all of them. */
  servings: number | null;
  now: Date;
};

/** Puts a seasoning from the pantry on the dish of a counter, and tells how many servings it covered. */
export async function seasonCounter(
  { counters, pantries }: KitchenDeps,
  { playerId, counterId, seasoningKey, servings, now }: SeasonCounterInput,
): Promise<{ servings: number }> {
  const [counter, pantry] = await Promise.all([loadCounter(counters, playerId, counterId), pantries.find(playerId)]);
  const available = Math.min(quantityOf(pantry, seasoningKey), servings ?? Number.POSITIVE_INFINITY);
  const seasoned = season(counter, seasoningByKey(seasoningKey), available);
  await Promise.all([
    counters.save(playerId, [seasoned.counter], now),
    pantries.save(playerId, takeOut(pantry, seasoningKey, seasoned.used), now),
  ]);
  return { servings: seasoned.used };
}
