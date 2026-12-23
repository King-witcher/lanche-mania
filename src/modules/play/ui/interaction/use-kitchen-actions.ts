"use client";

import { useCallback, type RefObject } from "react";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { currentPrepStep, type StoveView } from "@/modules/kitchen/client";
import { stoveLevelIn } from "../../application/stove-level";
import {
  chooseRecipe,
  cleanStove,
  completePrepStep,
  discardDish,
  discardServings,
  rushCooking,
  serveDish,
  upgradeStove,
} from "../actions";
import type { SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";

/** Stove and counter actions with the floating feedback shown over the item on success. */
export function useKitchenActions(run: RunAction, scene: RefObject<SceneHandle | null>) {
  const float = useCallback(
    (stoveId: string, text: string, tone: "good" | "info" | "bad" = "good") =>
      scene.current?.floatAtItem(stoveId, text, tone),
    [scene],
  );

  const choose = useCallback(
    async (stoveId: string, recipeKey: string) => {
      const result = await run(() => chooseRecipe(stoveId, recipeKey));
      const recipe = findRecipe(recipeKey);
      if (result?.ok && recipe) float(stoveId, `−${recipe.cost} moedas`, "info");
      return result?.ok ?? false;
    },
    [run, float],
  );

  const prepStep = useCallback(
    async (stove: StoveView) => {
      const step = currentPrepStep(stove);
      const result = await run(() => completePrepStep(stove.id));
      if (!result?.ok) return;
      const last = step !== null && step.number === step.total;
      float(stove.id, last ? "Cozinhando!" : `+etapa ${step?.number ?? ""}`.trim(), "info");
    },
    [run, float],
  );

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
    async (stoveId: string) => {
      const result = await run(() => rushCooking(stoveId));
      if (result?.ok) float(stoveId, "Pronto!");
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

  const discard = useCallback(
    async (itemId: string, from: "stove" | "counter") => {
      const result = await run(() => (from === "stove" ? discardDish(itemId) : discardServings(itemId)));
      if (result?.ok) float(itemId, "Jogado fora", "info");
      return result?.ok ?? false;
    },
    [run, float],
  );

  return { choose, prepStep, serve, clean, rush, upgrade, discard };
}

export type KitchenActions = ReturnType<typeof useKitchenActions>;
