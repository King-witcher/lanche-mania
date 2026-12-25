"use client";

import { useCallback, type RefObject } from "react";
import { findFurniture, findRecipe, findSupply, recipeAtStove } from "@/modules/catalog";
import { formatDuration, potionSavingAt, seasoningOn, type StoveView } from "@/modules/kitchen/client";
import { stoveLevelIn } from "../../application/stove-level";
import {
  applyPotion,
  cleanStove,
  discardDish,
  discardServings,
  rushCooking,
  seasonCounter,
  serveDish,
  swapPieces,
  upgradeStove,
} from "../actions";
import type { SwapInput } from "../action-input";
import type { FloatTone, SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";
import type { SeasonAmount } from "./use-season-amount";

/** Stove and counter actions, and swapping any piece in place, with the floating feedback shown over the item on success. */
export function useKitchenActions(run: RunAction, scene: RefObject<SceneHandle | null>) {
  const float = useCallback((itemId: string, text: string, tone?: FloatTone) => scene.current?.floatAtItem(itemId, text, tone), [scene]);

  const serve = useCallback(
    async (stove: StoveView) => {
      const recipe = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;
      const result = await run(() => serveDish(stove.id));
      if (result?.ok && recipe) {
        const { servings } = recipeAtStove(recipe, stoveLevelIn(result.snapshot.cafe, stove.id));
        float(stove.id, `+${servings} porções`);
      }
      return result?.ok ?? false;
    },
    [run, float],
  );

  const clean = useCallback(
    async (stoveId: string) => {
      const result = await run(() => cleanStove(stoveId));
      if (result?.ok) float(stoveId, "Fogão limpo", "info");
      return result?.ok ?? false;
    },
    [run, float],
  );

  const rush = useCallback(
    async (stoveId: string, amount: "hour" | "all") => {
      const result = await run(() => rushCooking(stoveId, amount));
      if (result?.ok) float(stoveId, amount === "hour" ? "−1 h" : "Pronto!");
      return result?.ok ?? false;
    },
    [run, float],
  );

  const speedUp = useCallback(
    async (stove: StoveView, potionKey: string) => {
      const result = await run(() => applyPotion(stove.id, potionKey));
      const potion = findSupply(potionKey);
      if (result?.ok && potion?.kind === "potion") {
        float(stove.id, `−${formatDuration(potionSavingAt(stove, potion.savesMs, result.snapshot.serverNow))}`);
      }
      return result?.ok ?? false;
    },
    [run, float],
  );

  const season = useCallback(
    async (counterId: string, seasoningKey: string, servings: SeasonAmount) => {
      const result = await run(() => seasonCounter(counterId, seasoningKey, servings));
      const counter = result?.ok && result.snapshot.kitchen.counters.find(({ id }) => id === counterId);
      const seasoned = counter && seasoningOn(counter);
      // Shared between counters, the jar takes a few clicks: each tells how far this one is.
      if (seasoned) float(counterId, `+${seasoned.bonus} em ${counter.seasonedServings} de ${counter.servings}`);
      return result?.ok ?? false;
    },
    [run, float],
  );

  const upgrade = useCallback(
    async (stoveId: string, toLevel: number) => {
      const result = await run(() => upgradeStove(stoveId, toLevel));
      if (result?.ok) float(stoveId, `Nível ${toLevel}!`);
      return result?.ok ?? false;
    },
    [run, float],
  );

  const swap = useCallback(
    async (input: SwapInput) => {
      const { itemId, toKey } = input;
      const result = await run(() => swapPieces(input));
      if (result?.ok) float(itemId, `${findFurniture(toKey)?.name}!`);
      return result?.ok ?? false;
    },
    [run, float],
  );

  const discard = useCallback(
    async (itemId: string, from: "stove" | "counter") => {
      const result = await run(() => (from === "stove" ? discardDish(itemId) : discardServings(itemId)));
      if (result?.ok) float(itemId, "Jogado fora", "info");
      return result?.ok ?? false;
    },
    [run, float],
  );

  return { serve, clean, rush, speedUp, season, upgrade, swap, discard };
}

export type KitchenActions = ReturnType<typeof useKitchenActions>;
