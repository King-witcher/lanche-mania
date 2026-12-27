import { findRecipe, recipeAtStove, type RecipeKey, type StoveLevel } from "@/modules/catalog";
import { stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { stoveLevelIn } from "../../domain/stove-level";

/** A dish the player sent from the menu to a stove, and the server has not answered yet. */
export type ChosenDish = { stoveId: string; recipeKey: RecipeKey };

export type FreeStove = { id: string; level: StoveLevel };

type KitchenState = Pick<GameSnapshot, "cafe" | "kitchen" | "wallet">;

/** As if they were already cooking and paid for: the next click finds the next free stove, and only the money left. */
export function withChosenDishes({ cafe, kitchen, wallet }: KitchenState, chosen: readonly ChosenDish[], nowMs: number): KitchenState {
  let { coins } = wallet;
  const stoves = kitchen.stoves.map((stove) => {
    const recipe = findRecipe(chosen.find(({ stoveId }) => stoveId === stove.id)?.recipeKey ?? "");
    // The snapshot with the dish on the stove may arrive just before the dish leaves the queue.
    if (!recipe || stoveStatusAt(stove, nowMs) !== "empty") return stove;
    const { cost, cookMs, freshMs } = recipeAtStove(recipe, stoveLevelIn(cafe, stove.id));
    coins -= cost;
    const readyAt = nowMs + cookMs;
    return { ...stove, recipeKey: recipe.key, cookingStartedAt: nowMs, readyAt, spoilsAt: readyAt + freshMs };
  });
  return { cafe, kitchen: { ...kitchen, stoves }, wallet: { ...wallet, coins } };
}

/** Where the next dishes go, in this order: the stove the player clicked, while it is free, and then the best ones. */
export function freeStoves({ cafe, kitchen }: Omit<KitchenState, "wallet">, nowMs: number, clickedId?: string): FreeStove[] {
  const rank = ({ id, level }: FreeStove) => (id === clickedId ? Number.POSITIVE_INFINITY : level);
  return kitchen.stoves
    .filter((stove) => stoveStatusAt(stove, nowMs) === "empty")
    .map(({ id }) => ({ id, level: stoveLevelIn(cafe, id) }))
    .sort((a, b) => rank(b) - rank(a));
}
