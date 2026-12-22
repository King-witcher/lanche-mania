"use client";

import { useCallback } from "react";
import type { CafeView } from "@/modules/cafe/client";
import { buyFurniture, expandCafe, moveFurniture, sellFurniture, applySurface } from "../actions";
import type { RunAction } from "../state/use-game";
import { nextRotation, placementFits } from "./screen-mode";
import type { ScreenModeApi } from "./use-screen-mode";

/** Shop and layout-editor actions; each one hands the decision to the server. */
export function useLayoutActions(
  run: RunAction,
  cafe: CafeView,
  modeApi: ScreenModeApi,
  notify: (text: string) => void,
) {
  const { mode, placementValid, back, select } = modeApi;

  const confirmPlacement = useCallback(async () => {
    if (mode.kind !== "place") return;
    if (!placementValid) {
      notify("Não cabe aqui: escolha um lugar livre dentro da lanchonete.");
      return;
    }
    const { furnitureKey, x, y, rotation, movingItemId } = mode.placement;
    const result = await run(() =>
      movingItemId ? moveFurniture(movingItemId, x, y, rotation) : buyFurniture(furnitureKey, x, y, rotation),
    );
    if (result?.ok) back();
  }, [mode, placementValid, run, back, notify]);

  /** Rotates in place when it fits; otherwise the player has to move it. */
  const rotateItem = useCallback(
    async (itemId: string) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (!item) return;
      const rotated = { furnitureKey: item.furnitureKey, x: item.x, y: item.y, rotation: nextRotation(item.rotation), movingItemId: item.id };
      if (!placementFits(cafe, rotated)) {
        notify("Girado ele não cabe aqui. Use Mover para escolher outro lugar.");
        return;
      }
      await run(() => moveFurniture(item.id, item.x, item.y, rotated.rotation));
    },
    [cafe, run, notify],
  );

  const sellItem = useCallback(
    async (itemId: string) => {
      const result = await run(() => sellFurniture(itemId));
      if (result?.ok) select(null);
      return result?.ok ?? false;
    },
    [run, select],
  );

  const chooseSurface = useCallback((surfaceKey: string) => void run(() => applySurface(surfaceKey)), [run]);
  const expand = useCallback(() => void run(expandCafe), [run]);

  return { confirmPlacement, rotateItem, sellItem, chooseSurface, expand };
}
