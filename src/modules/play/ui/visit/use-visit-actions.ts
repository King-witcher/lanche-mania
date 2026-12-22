"use client";

import { useCallback, type RefObject } from "react";
import { XP_PER_NEIGHBOR_SERVING } from "@/modules/catalog";
import type { SceneHandle } from "../scene/types";
import { favoriteFromVisit, helpNeighbor, orderAtNeighbor } from "../visit-actions";
import type { StoveHelp } from "./stove-help";
import type { RunVisitAction } from "./use-visit";

/** Visit actions with the floating feedback shown over the furniture on success. */
export function useVisitActions(run: RunVisitAction, hostUsername: string, scene: RefObject<SceneHandle | null>) {
  const order = useCallback(
    async (counterId: string, servings: number) => {
      const result = await run(() => orderAtNeighbor(hostUsername, counterId, servings));
      if (result?.ok) scene.current?.floatAtItem(counterId, `+${servings * XP_PER_NEIGHBOR_SERVING} XP`);
      return result?.ok ?? false;
    },
    [run, hostUsername, scene],
  );

  const help = useCallback(
    async (stoveId: string, kind: StoveHelp) => {
      const result = await run(() => helpNeighbor(hostUsername, stoveId));
      if (result?.ok) scene.current?.floatAtItem(stoveId, kind === "clean" ? "Fogão limpo" : "Ajudou!", "info");
      return result?.ok ?? false;
    },
    [run, hostUsername, scene],
  );

  const setFavorite = useCallback(
    (neighborId: string, favorite: boolean) => run(() => favoriteFromVisit(hostUsername, neighborId, favorite)),
    [run, hostUsername],
  );

  return { order, help, setFavorite };
}

export type VisitActions = ReturnType<typeof useVisitActions>;
