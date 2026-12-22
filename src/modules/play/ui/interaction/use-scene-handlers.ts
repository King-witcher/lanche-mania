"use client";

import { stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { SceneCallbacks } from "../scene/types";
import type { Overlay } from "./overlay";
import type { KitchenActions } from "./use-kitchen-actions";
import type { ScreenModeApi } from "./use-screen-mode";

type Deps = {
  snapshot: GameSnapshot;
  nowMs: number;
  pending: boolean;
  modeApi: ScreenModeApi;
  kitchen: KitchenActions;
  setOverlay: (overlay: Overlay) => void;
  confirmPlacement: () => void;
};

/**
 * What a click on the scene means in each mode. In play mode the stove itself
 * is the button (fast clicking, like the genre): its status decides the action.
 */
export function useSceneHandlers(deps: Deps): SceneCallbacks {
  const { snapshot, nowMs, pending, modeApi, kitchen, setOverlay, confirmPlacement } = deps;

  const { mode } = modeApi;

  const playClick = (itemId: string, screen: { x: number; y: number }) => {
    const item = snapshot.cafe.items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.kind !== "stove") {
      setOverlay({ kind: "item-tip", itemId, screen });
      return;
    }
    const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
    if (!stove || pending) return;
    switch (stoveStatusAt(stove, nowMs)) {
      case "empty":
        return setOverlay({ kind: "recipes", stoveId: stove.id });
      case "preparing":
        return void kitchen.prepStep(stove);
      case "cooking":
        return setOverlay({ kind: "stove", stoveId: stove.id });
      case "ready":
        return void kitchen.serve(stove);
      case "spoiled":
        return void kitchen.clean(stove.id);
    }
  };

  return {
    onItemClick: (itemId, screen) => {
      if (mode.kind === "edit") modeApi.select(itemId);
      else if (mode.kind === "play") playClick(itemId, screen);
    },
    onTileClick: (cell) => {
      if (mode.kind === "edit") modeApi.select(null);
      if (mode.kind === "play") setOverlay(null);
      if (mode.kind !== "place") return;
      const { x, y } = mode.placement;
      if (x === cell.x && y === cell.y) confirmPlacement();
      else modeApi.movePlacement(cell);
    },
    onPointerTile: (cell) => {
      if (cell && mode.kind === "place") modeApi.movePlacement(cell);
    },
  };
}
