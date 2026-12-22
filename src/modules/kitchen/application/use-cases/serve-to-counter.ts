import type { RecipeKey } from "@/modules/catalog";
import { addDish, chooseCounterFor } from "../../domain/counter";
import { collect } from "../../domain/stove";
import { loadCounter, loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type ServeToCounterInput = {
  playerId: string;
  stoveId: string;
  /** Omit to let the kitchen pick (same dish first, then an empty counter). */
  counterId?: string;
  now: Date;
};

export type ServeToCounterResult = {
  recipeKey: RecipeKey;
  servings: number;
  /** XP earned by serving; `play` credits it. */
  xp: number;
  counterId: string;
};

export async function serveToCounter(
  { stoves, counters }: KitchenDeps,
  { playerId, stoveId, counterId, now }: ServeToCounterInput,
): Promise<ServeToCounterResult> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const collected = collect(stove, now);
  const { dish } = collected;

  const counter = counterId
    ? await loadCounter(counters, playerId, counterId)
    : chooseCounterFor(await counters.listByPlayer(playerId), dish);
  const filled = addDish(counter, dish, now);

  await stoves.save(playerId, collected.stove, now);
  await counters.save(playerId, filled, now);
  return { recipeKey: dish.recipeKey, servings: dish.servings, xp: dish.xp, counterId: counter.id };
}
