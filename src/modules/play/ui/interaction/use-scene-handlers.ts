"use client";

import type { RefObject } from "react";
import { hasCounterFor, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useClock } from "../clock/use-clock";
import type { WalkTo } from "../presence/use-stroll";
import type { SceneCallbacks, SceneEditEvent, SceneHandle } from "../scene/types";
import { expansionOffer } from "../state/expansion-offer";
import { isUnsaved } from "./layout-ops";
import type { Overlay } from "./overlay";
import type { KitchenQueue } from "./use-kitchen-queue";
import type { LayoutActions } from "./use-layout-actions";
import type { ScreenModeApi } from "./use-screen-mode";
import type { SupplyInHand } from "./use-supply-in-hand";

type Deps = {
  snapshot: GameSnapshot;
  modeApi: ScreenModeApi;
  kitchenQueue: KitchenQueue;
  layout: LayoutActions;
  inHand: SupplyInHand | null;
  scene: RefObject<SceneHandle | null>;
  walkTo: WalkTo;
  setOverlay: (overlay: Overlay) => void;
  speak: () => void;
  visit: (neighborId: string) => void;
  onItemHover: (itemId: string | null) => void;
  /** This click is to close what is open. */
  wasOpenAtPress: () => boolean;
};

/**
 * What a click on the scene means in each mode. In play mode the stove itself
 * is the button (fast clicking, like the genre): its status decides the action.
 * The player's character walks to the floor they click, or sits on a chair; nothing else moves it or waits for it.
 */
export function useSceneHandlers(deps: Deps): SceneCallbacks {
  const {
    snapshot,
    modeApi,
    kitchenQueue,
    layout,
    inHand,
    scene,
    walkTo,
    setOverlay,
    speak,
    visit,
    onItemHover,
    wasOpenAtPress,
  } = deps;
  const clock = useClock();

  const playClick = (itemId: string) => {
    const item = snapshot.cafe.items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.kind !== "stove") {
      // Nobody loses their chair to the owner. Sitting there already, or with no way to sit, the click shows its card.
      if (item.kind === "chair" && scene.current?.freeSeatNear(itemId) === itemId) {
        setOverlay(null);
        return void walkTo({ to: "seat", chairId: itemId });
      }
      return setOverlay({ kind: "item-tip", itemId });
    }
    const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
    if (!stove) return;
    switch (stoveStatusAt(stove, clock.now())) {
      case "empty":
        return setOverlay({ kind: "recipes", stoveId: stove.id });
      case "cooking":
        return setOverlay({ kind: "stove", stoveId: stove.id });
      case "ready":
        // Nowhere to serve it: the panel explains why and offers to throw it away.
        if (stove.recipeKey && !hasCounterFor(snapshot.kitchen.counters, stove.recipeKey)) {
          return setOverlay({ kind: "stove", stoveId: stove.id });
        }
        return void kitchenQueue.empty(stove.id);
      case "spoiled":
        return void kitchenQueue.empty(stove.id);
    }
  };

  const editLayout = (event: SceneEditEvent) => {
    switch (event.type) {
      case "ghost-move":
        return modeApi.movePlacement(event.cell, event.rotation);
      case "ghost-confirm":
        return layout.confirmPlacement();
      case "grab":
        return layout.grabItem(event.itemId);
      case "drop":
        return layout.dropItem();
      case "grab-cancel":
        return layout.cancelDrag();
      case "rotate":
        return event.itemId ? layout.rotateItem(event.itemId) : modeApi.rotatePlacement();
    }
  };

  return {
    onItemClick: (itemId) => {
      const mode = modeApi.current();
      if (mode.kind === "play") playClick(itemId);
      else if (mode.kind === "use") inHand?.applyTo(itemId);
      else if (mode.kind === "edit" && !isUnsaved(itemId)) modeApi.select(itemId);
    },
    onSweep: (stoveId) => {
      setOverlay(null);
      // Android only: a tick under the finger at each dish.
      if (kitchenQueue.empty(stoveId)) navigator.vibrate?.(12);
    },
    onItemMenu: (itemId) => {
      if (modeApi.current().kind === "play" && !isUnsaved(itemId)) setOverlay({ kind: "item-menu", itemId });
    },
    onTileClick: ({ x, y }) => {
      const mode = modeApi.current();
      if (mode.kind === "play") {
        setOverlay(null);
        if (!wasOpenAtPress()) void walkTo({ to: "cell", x, y });
      } else if (mode.kind === "edit") modeApi.select(null);
    },
    onItemHover,
    onNeighborClick: (neighborId) => {
      // With something in hand, a click that misses the counter must not leave the café.
      if (modeApi.current().kind === "play") visit(neighborId);
    },
    onMailboxClick: () => setOverlay({ kind: "mailbox" }),
    onMeClick: () => {
      setOverlay(null);
      speak();
    },
    onExpansionClick: () => {
      const offer = expansionOffer(snapshot);
      if (offer && modeApi.current().kind === "play") setOverlay({ kind: "expansion", toTier: offer.tier });
    },
    onEdit: editLayout,
  };
}
