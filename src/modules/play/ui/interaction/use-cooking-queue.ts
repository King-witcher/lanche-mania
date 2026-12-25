"use client";

import { type RefObject, useCallback } from "react";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { stoveLevelIn } from "../../application/stove-level";
import { chooseRecipe } from "../actions";
import { formatSigned } from "../format";
import type { SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";
import type { ChosenDish } from "./chosen-dishes";
import { useActionQueue } from "./use-action-queue";

/**
 * Sends dishes to the stoves one after the other, so the player fills the whole
 * kitchen without waiting for each one. Sending one twice is safe: it finds the
 * stove taken, and costs nothing.
 */
export function useCookingQueue(run: RunAction, scene: RefObject<SceneHandle | null>) {
  const perform = useCallback(
    async ({ stoveId, recipeKey }: ChosenDish) => {
      const result = await run(() => chooseRecipe(stoveId, recipeKey));
      const recipe = findRecipe(recipeKey);
      if (result?.ok && recipe) {
        const { cost } = recipeAtStove(recipe, stoveLevelIn(result.snapshot.cafe, stoveId));
        scene.current?.floatAtItem(stoveId, `${formatSigned(-cost)} moedas`, "info");
      }
      return result;
    },
    [run, scene],
  );
  const { ops: chosen, push: cook } = useActionQueue<ChosenDish>(perform);
  return { chosen, cook };
}

export type CookingQueue = ReturnType<typeof useCookingQueue>;
