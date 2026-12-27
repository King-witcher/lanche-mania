"use client";

import { type RefObject, useCallback, useMemo } from "react";
import { findRecipe, recipeAtStove } from "@/modules/catalog";
import { counterFor, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { stoveLevelIn } from "../../domain/stove-level";
import type { KitchenStepInput } from "../action-input";
import { workAtStoves } from "../actions";
import { playServe } from "../audio/use-sound-effects";
import { useClock } from "../clock/use-clock";
import { formatSigned } from "../format";
import type { SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";
import type { ChosenDish } from "./chosen-dishes";
import { canEmpty, type EmptiedStove, withEmptiedStoves } from "./served-dishes";
import { type Queued, useActionQueue } from "./use-action-queue";

type KitchenOp = ({ type: "cook" } & ChosenDish) | ({ type: "empty" } & EmptiedStove);

/** `latest`: the last snapshot the server sent, even before React draws it. */
type KitchenLine = { run: RunAction; snapshot: GameSnapshot; latest: () => GameSnapshot };

const isEmptied = (op: Queued<KitchenOp>) => op.type === "empty";

/** The whole kitchen fits in one request. */
const AT_ONCE = 100;
/** A finger crosses from one stove to the next in less than this, and the screen already shows them done. */
const GATHER_MS = 200;

function stepOf(op: KitchenOp): KitchenStepInput {
  const { stoveId } = op;
  if (op.type === "cook") return { type: "cook", stoveId, recipeKey: op.recipeKey };
  return { type: op.servings > 0 ? "serve" : "clean", stoveId, recipeKey: op.recipeKey, readyAt: op.readyAt };
}

/**
 * What the player does at the stoves goes to the server in order, together with
 * whatever else they did while the last answer did not come, so filling or
 * emptying the whole kitchen takes two or three requests. The
 * `snapshot` it returns already has the emptied stoves; the chosen dishes only
 * show in the menu (`withChosenDishes`). Sending one twice is safe: it finds
 * the stove taken, or empty, and changes nothing.
 */
export function useKitchenQueue({ run, snapshot: saved, latest }: KitchenLine, scene: RefObject<SceneHandle | null>) {
  const clock = useClock();
  const perform = useCallback(
    async (ops: readonly KitchenOp[]) => {
      const result = await run(() => workAtStoves(ops.map(stepOf)));
      if (!result?.snapshot) return result;
      const { cafe, kitchen } = result.snapshot;
      for (const op of ops) {
        const recipe = op.type === "cook" ? findRecipe(op.recipeKey) : undefined;
        // One refused does not stop the others: only what is really cooking was paid for.
        if (!recipe || !kitchen.stoves.some(({ id, recipeKey }) => id === op.stoveId && recipeKey === recipe.key)) continue;
        const { cost } = recipeAtStove(recipe, stoveLevelIn(cafe, op.stoveId));
        scene.current?.floatAtItem(op.stoveId, `${formatSigned(-cost)} moedas`, "info");
      }
      return result;
    },
    [run, scene],
  );
  const { ops, push, waiting, settled } = useActionQueue<KitchenOp>(perform, { atOnce: AT_ONCE, gatherMs: GATHER_MS });
  const kitchen = useMemo(() => withEmptiedStoves(saved.kitchen, ops.filter(isEmptied)), [saved.kitchen, ops]);
  const snapshot = useMemo(() => (kitchen === saved.kitchen ? saved : { ...saved, kitchen }), [saved, kitchen]);

  /**
   * Serves a ready dish, or cleans a spoiled one. False when there is nothing to do there. A sweep crosses several
   * stoves before React draws again: each one looks at the kitchen the one before left.
   */
  const empty = useCallback(
    (stoveId: string): boolean => {
      const { cafe, kitchen } = latest();
      const nowMs = clock.now();
      const now = withEmptiedStoves(kitchen, waiting().filter(isEmptied));
      const stove = now.stoves.find(({ id }) => id === stoveId);
      const recipe = stove?.recipeKey ? findRecipe(stove.recipeKey) : undefined;
      if (!stove?.readyAt || !recipe || !canEmpty(stove, nowMs)) return false;
      const spoiled = stoveStatusAt(stove, nowMs) === "spoiled";
      const counter = spoiled ? undefined : counterFor(now.counters, recipe.key);
      if (!spoiled && !counter) {
        scene.current?.floatAtItem(stoveId, "Sem balcão livre", "info");
        return false;
      }
      const { servings } = recipeAtStove(recipe, stoveLevelIn(cafe, stoveId));
      push({ type: "empty", stoveId, recipeKey: recipe.key, readyAt: stove.readyAt, servings: spoiled ? 0 : servings });
      if (counter) scene.current?.flyDish(stoveId, counter.id, recipe.key);
      scene.current?.floatAtItem(stoveId, spoiled ? "Fogão limpo" : `+${servings}`, spoiled ? "info" : "good");
      playServe();
      return true;
    },
    [clock, latest, push, scene, waiting],
  );
  const cook = useCallback((dish: ChosenDish) => void push({ type: "cook", ...dish }), [push]);
  const chosen = useMemo(() => ops.flatMap((op) => (op.type === "cook" ? [op] : [])), [ops]);

  return { snapshot, chosen, cook, empty, settled };
}

export type KitchenQueue = ReturnType<typeof useKitchenQueue>;
