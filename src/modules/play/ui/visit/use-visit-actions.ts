"use client";

import { useCallback, useMemo, type RefObject } from "react";
import { XP_PER_NEIGHBOR_SERVING } from "@/modules/catalog";
import type { SceneHandle } from "../scene/types";
import { favoriteFromVisit, helpNeighbor, orderAtNeighbor, rateNeighbor } from "../visit-actions";
import type { RunVisitAction } from "./use-visit";

/** Visit actions with the floating feedback shown over the furniture on success. */
export function useVisitActions(run: RunVisitAction, hostUsername: string, scene: RefObject<SceneHandle | null>) {
  const order = useCallback(
    async (counterId: string, seatId: string) => {
      const result = await run(() => orderAtNeighbor(hostUsername, counterId, 1));
      if (result?.ok) scene.current?.floatAtItem(seatId, `+${XP_PER_NEIGHBOR_SERVING} XP`);
      return result?.ok ?? false;
    },
    [run, hostUsername, scene],
  );

  const help = useCallback(
    async (stoveId: string) => {
      const result = await run(() => helpNeighbor(hostUsername, stoveId));
      if (result?.ok) scene.current?.floatAtItem(stoveId, "Fogão limpo", "info");
      return result?.ok ?? false;
    },
    [run, hostUsername, scene],
  );

  const setFavorite = useCallback(
    (neighborId: string, favorite: boolean) => run(() => favoriteFromVisit(hostUsername, neighborId, favorite)),
    [run, hostUsername],
  );

  const rate = useCallback(() => run(() => rateNeighbor(hostUsername)), [run, hostUsername]);

  return useMemo(() => ({ order, help, setFavorite, rate }), [order, help, setFavorite, rate]);
}

export type VisitActions = ReturnType<typeof useVisitActions>;
