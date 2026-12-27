import type { RecipeKey, StoveLevel } from "@/modules/catalog";
import { addDish, chooseCounterFor } from "../../domain/counter";
import { collect } from "../../domain/stove";
import { loadCounter, loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type ServeToCounterInput = {
  playerId: string;
  stoveId: string;
  stoveLevel: StoveLevel;
  /** Omit to let the kitchen pick (same dish first, then an empty counter). */
  counterId?: string;
  now: Date;
};

export type ServeToCounterResult = {
  recipeKey: RecipeKey;
  servings: number;
  counterId: string;
};

export async function serveToCounter(
  { stoves, counters }: KitchenDeps,
  { playerId, stoveId, stoveLevel, counterId, now }: ServeToCounterInput,
): Promise<ServeToCounterResult> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const collected = collect(stove, stoveLevel, now);
  const { dish } = collected;

  const counter = counterId
    ? await loadCounter(counters, playerId, counterId)
    : chooseCounterFor(await counters.listByPlayer(playerId), dish);
  const filled = addDish(counter, dish, now);

  await Promise.all([stoves.save(playerId, collected.stove, now), counters.save(playerId, [filled], now)]);
  return { recipeKey: dish.recipeKey, servings: dish.servings, counterId: counter.id };
}
