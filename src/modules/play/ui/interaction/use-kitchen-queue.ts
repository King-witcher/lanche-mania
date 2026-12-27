"use client";

import { type RefObject, useCallback, useEffect, useMemo, useRef } from "react";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { counterFor, stoveStatusAt } from "@/modules/kitchen/client";
import type { ActionResult, GameSnapshot } from "../../application/snapshot";
import { stoveLevelIn } from "../../application/stove-level";
import { chooseRecipe, cleanStove, serveDish } from "../actions";
import { playServe } from "../audio/use-sound-effects";
import { formatSigned } from "../format";
import type { SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";
import type { ChosenDish } from "./chosen-dishes";
import { canEmpty, type EmptiedStove, withEmptiedStoves } from "./served-dishes";
import { type Queued, useActionQueue } from "./use-action-queue";

type KitchenOp = ({ type: "cook" } & ChosenDish) | ({ type: "empty" } & EmptiedStove);

const isEmptied = (op: Queued<KitchenOp>) => op.type === "empty";

function send(op: KitchenOp): Promise<ActionResult> {
  if (op.type === "cook") return chooseRecipe(op.stoveId, op.recipeKey);
  return op.servings > 0 ? serveDish(op.stoveId) : cleanStove(op.stoveId);
}

/**
 * What the player does at the stoves goes to the server one by one, in order,
 * so filling or emptying the whole kitchen never waits for the network. The
 * `snapshot` it returns already has the emptied stoves; the chosen dishes only
 * show in the menu (`withChosenDishes`). Sending one twice is safe: it finds
 * the stove taken, or empty, and changes nothing.
 */
export function useKitchenQueue(run: RunAction, saved: GameSnapshot, nowMs: number, scene: RefObject<SceneHandle | null>) {
  const perform = useCallback(
    async (op: KitchenOp) => {
      const result = await run(() => send(op));
      const recipe = op.type === "cook" ? findRecipe(op.recipeKey) : undefined;
      if (result?.ok && recipe) {
        const { cost } = recipeAtStove(recipe, stoveLevelIn(result.snapshot.cafe, op.stoveId));
        scene.current?.floatAtItem(op.stoveId, `${formatSigned(-cost)} moedas`, "info");
      }
      return result;
    },
    [run, scene],
  );
  const { ops, push, waiting } = useActionQueue<KitchenOp>(perform);
  const kitchen = useMemo(() => withEmptiedStoves(saved.kitchen, ops.filter(isEmptied)), [saved.kitchen, ops]);
  const snapshot = useMemo(() => (kitchen === saved.kitchen ? saved : { ...saved, kitchen }), [saved, kitchen]);

  // A sweep crosses several stoves before React draws again: each one looks at the kitchen the one before left.
  const latest = useRef({ saved, nowMs });
  useEffect(() => {
    latest.current = { saved, nowMs };
  });

  /** Serves a ready dish, or cleans a spoiled one. False when there is nothing to do there. */
  const empty = useCallback(
    (stoveId: string): boolean => {
      const { saved, nowMs } = latest.current;
      const now = withEmptiedStoves(saved.kitchen, waiting().filter(isEmptied));
      const stove = now.stoves.find(({ id }) => id === stoveId);
      const recipe = stove?.recipeKey ? findRecipe(stove.recipeKey) : undefined;
      if (!stove || !recipe || !canEmpty(stove, nowMs)) return false;
      const spoiled = stoveStatusAt(stove, nowMs) === "spoiled";
      const counter = spoiled ? undefined : counterFor(now.counters, recipe.key);
      if (!spoiled && !counter) {
        scene.current?.floatAtItem(stoveId, "Sem balcão livre", "info");
        return false;
      }
      const { servings } = recipeAtStove(recipe, stoveLevelIn(saved.cafe, stoveId));
      push({ type: "empty", stoveId, recipeKey: recipe.key, readyAt: stove.readyAt, servings: spoiled ? 0 : servings });
      if (counter) scene.current?.flyDish(stoveId, counter.id, recipe.key);
      scene.current?.floatAtItem(stoveId, spoiled ? "Fogão limpo" : `+${servings}`, spoiled ? "info" : "good");
      playServe();
      return true;
    },
    [push, scene, waiting],
  );
  const cook = useCallback((dish: ChosenDish) => void push({ type: "cook", ...dish }), [push]);
  const chosen = useMemo(() => ops.flatMap((op) => (op.type === "cook" ? [op] : [])), [ops]);

  return { snapshot, chosen, cook, empty };
}

export type KitchenQueue = ReturnType<typeof useKitchenQueue>;
