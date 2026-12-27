"use client";

import { useCallback, useRef, useState } from "react";
import { findFurniture } from "@/modules/catalog";
import { isWallPiece, type CafeView } from "@/modules/cafe/client";
import type { WalletView } from "@/modules/economy/client";
import { applySurface, expandCafe } from "../actions";
import type { RunAction } from "../state/use-game";
import type { ToastTone } from "../state/use-toasts";
import { applyLayoutOps, isUnsaved, storedCount, undoStep, unsavedCost, type LayoutOp, type PastSpot } from "./layout-ops";
import { roomFullText } from "../room-space-text";
import { roomSpaceFor } from "./room-space";
import { placementFits, replacedIn, rotatedInPlace, type Bought, type NewPlacementOptions, type Placement } from "./screen-mode";
import type { LayoutQueue } from "./use-layout-queue";
import type { ScreenModeApi } from "./use-screen-mode";

/** A double tap must not place the copy offered right after another one. */
const DOUBLE_TAP_MS = 400;

type Deps = {
  run: RunAction;
  queue: LayoutQueue;
  wallet: WalletView;
  waiters: number;
  playerLevel: number;
  modeApi: ScreenModeApi;
  notify: (text: string, tone: ToastTone) => void;
};

/** Shop and layout-editor actions: shown right away, decided by the server. */
export function useLayoutActions({ run, queue, wallet, waiters, playerLevel, modeApi, notify }: Deps) {
  const { cafe, ops, push } = queue;
  const { current, back, select, startPlacing, startMove, finishPurchase } = modeApi;
  const [history, setHistory] = useState<PastSpot[]>([]);
  const offered = useRef<{ placement: Placement; at: number } | null>(null);

  const affordable = useCallback(
    (furnitureKey: string) => {
      const price = findFurniture(furnitureKey)?.price;
      if (!price) return false;
      return wallet[price.currency] - unsavedCost(ops, price.currency) >= price.amount;
    },
    [ops, wallet],
  );

  const moveTo = useCallback(
    ({ movingItemId: itemId, x, y, rotation }: Placement) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (!itemId || !item || (item.x === x && item.y === y && item.rotation === rotation)) return;
      setHistory((past) => [...past, { itemId, x: item.x, y: item.y, rotation: item.rotation }]);
      push({ type: "move", itemId, x, y, rotation });
    },
    [cafe.items, push],
  );

  /** Puts something new in hand, or says why the room does not take it. In a full room it can only take the place of another model. `room`: when it just changed and was not rendered yet. */
  const takeInHand = useCallback(
    (furnitureKey: string, options: NewPlacementOptions = {}, room: CafeView = cafe) => {
      const space = roomSpaceFor(room, furnitureKey, waiters);
      if (space.kind !== "full") {
        startPlacing(furnitureKey, { ...options, onlyReplacing: space.kind === "replace" }, room);
        return true;
      }
      const kind = findFurniture(furnitureKey)?.kind;
      if (kind) notify(roomFullText(kind, space.limit, { waiters, level: playerLevel }), "info");
      return false;
    },
    [cafe, notify, playerLevel, startPlacing, waiters],
  );

  /** The next copy from the chest is already in hand, if the room still takes it. */
  const offerAnother = useCallback(
    ({ furnitureKey, x, y, rotation, restRotation }: Placement, placed: LayoutOp) => {
      const options = { near: { x, y }, rotation: restRotation ?? rotation, fromChest: true };
      if (!takeInHand(furnitureKey, options, applyLayoutOps(cafe, [placed]))) return back();
      const next = current();
      offered.current = next.kind === "place" ? { placement: next.placement, at: performance.now() } : null;
    },
    [back, cafe, current, takeInHand],
  );

  /** One at a time: the bar offers another one, so nobody buys more than they meant to. */
  const buyAt = useCallback(
    (placement: Placement) => {
      const { furnitureKey, x, y, rotation, restRotation } = placement;
      push({ type: "buy", furnitureKey, x, y, rotation, replacesId: replacedIn(cafe, placement)?.id });
      finishPurchase({ furnitureKey, x, y, rotation: restRotation ?? rotation });
    },
    [cafe, finishPurchase, push],
  );

  const buyAnother = useCallback(
    ({ furnitureKey, x, y, rotation }: Bought) => void takeInHand(furnitureKey, { near: { x, y }, rotation }),
    [takeInHand],
  );

  /** Goes on with another copy while the chest has one. */
  const takeOutAt = useCallback(
    (placement: Placement) => {
      const { furnitureKey, x, y, rotation } = placement;
      const left = storedCount(cafe.stored, furnitureKey);
      if (left === 0) {
        // The server refused to store it, or it was taken out on another device.
        notify("Esse móvel não está mais no baú.", "info");
        back();
        return;
      }
      const op = push({ type: "take-out", furnitureKey, x, y, rotation, replacesId: replacedIn(cafe, placement)?.id });
      if (left > 1) offerAnother(placement, op);
      else back();
    },
    [back, cafe, notify, offerAnother, push],
  );

  /** A click or button while placing. When it does not fit, the red ghost already says so. */
  const confirmPlacement = useCallback(() => {
    const mode = current();
    if (mode.kind !== "place" || !placementFits(cafe, mode.placement)) return;
    // It has no real id to replace yet: a moment later it does.
    const replaced = replacedIn(cafe, mode.placement);
    if (replaced && isUnsaved(replaced.id)) return;
    // The mouse moves the copy to the clicked tile first, so quick clicks on different tiles all count.
    const untouched = mode.placement === offered.current?.placement;
    if (untouched && performance.now() - offered.current!.at < DOUBLE_TAP_MS) return;
    if (mode.placement.fromChest) return takeOutAt(mode.placement);
    if (!mode.placement.movingItemId) return buyAt(mode.placement);
    moveTo(mode.placement);
    back();
  }, [back, buyAt, cafe, current, moveTo, takeOutAt]);

  const grabItem = useCallback(
    (itemId: string) => {
      if (!isUnsaved(itemId)) startMove(itemId, { held: true });
    },
    [startMove],
  );

  /** End of a drag: the item stays there or goes back to where it was. */
  const dropItem = useCallback(() => {
    const mode = current();
    if (mode.kind !== "place" || !mode.held) return;
    if (placementFits(cafe, mode.placement)) moveTo(mode.placement);
    else notify("Não cabe ali: o móvel voltou para onde estava.", "info");
    back();
  }, [back, cafe, current, moveTo, notify]);

  /** The drag was interrupted. A purchase being nudged with a finger is not a drag: it just stays. */
  const cancelDrag = useCallback(() => {
    const mode = current();
    if (mode.kind === "place" && mode.held) back();
  }, [back, current]);

  const rotateItem = useCallback(
    (itemId: string) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (!item || isUnsaved(itemId)) return;
      if (current().kind === "edit") select(itemId);
      const turned = rotatedInPlace(cafe, item);
      if (turned) moveTo(turned);
      else if (isWallPiece(item.furnitureKey)) notify("Não há espaço livre na outra parede.", "info");
      else notify("Sem espaço para girar aqui. Leve o móvel para um lugar mais livre.", "info");
    },
    [cafe, current, moveTo, notify, select],
  );

  const sellItem = useCallback(
    (itemId: string) => {
      if (!isUnsaved(itemId)) push({ type: "sell", itemId });
      if (current().kind === "edit") select(null);
    },
    [current, push, select],
  );

  const storeItem = useCallback(
    (itemId: string) => {
      if (!isUnsaved(itemId)) push({ type: "store", itemId });
      if (current().kind === "edit") select(null);
    },
    [current, push, select],
  );

  const sellStored = useCallback(
    (furnitureKey: string, count: number) => {
      const inChest = storedCount(cafe.stored, furnitureKey);
      if (inChest >= count) push({ type: "sell-stored", furnitureKey, count, inChest });
    },
    [cafe.stored, push],
  );

  const undo = useCallback(() => {
    const step = undoStep(cafe, history);
    setHistory(step?.rest ?? []);
    if (!step) return;
    const { x, y, rotation } = step.placement;
    push({ type: "move", itemId: step.itemId, x, y, rotation });
    select(step.itemId);
  }, [cafe, history, push, select]);

  /** Undo reaches only what was done since the editor was opened. */
  const clearHistory = useCallback(() => setHistory([]), []);

  const chooseSurface = useCallback((surfaceKey: string) => run(() => applySurface(surfaceKey)), [run]);
  const expand = useCallback(() => run(expandCafe), [run]);

  return {
    affordable,
    takeInHand,
    buyAnother,
    confirmPlacement,
    grabItem,
    dropItem,
    cancelDrag,
    rotateItem,
    sellItem,
    storeItem,
    sellStored,
    undo,
    clearHistory,
    canUndo: undoStep(cafe, history) !== null,
    chooseSurface,
    expand,
  };
}

export type LayoutActions = ReturnType<typeof useLayoutActions>;
