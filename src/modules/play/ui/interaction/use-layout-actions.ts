"use client";

import { useCallback, useRef, useState } from "react";
import { findFurniture, priceAt, shopKeyOf } from "@/modules/catalog";
import { isWallPiece } from "@/modules/cafe/client";
import type { WalletView } from "@/modules/economy/client";
import { applySurface, expandCafe } from "../actions";
import type { RunAction } from "../state/use-game";
import type { ToastTone } from "../state/use-toasts";
import { applyLayoutOps, isUnsaved, storedCount, undoStep, unsavedCost, type LayoutOp, type PastSpot } from "./layout-ops";
import { placementFits, rotatedInPlace, type Placement } from "./screen-mode";
import type { LayoutQueue } from "./use-layout-queue";
import type { ScreenModeApi } from "./use-screen-mode";

/** A double tap must not place the copy offered right after another one. */
const DOUBLE_TAP_MS = 400;

/** The same piece, but painted differently. */
export const isInAnotherColor = (key: string, than: string): boolean => key !== than && shopKeyOf(key) === shopKeyOf(than);

type Deps = {
  run: RunAction;
  queue: LayoutQueue;
  wallet: WalletView;
  playerLevel: number;
  modeApi: ScreenModeApi;
  notify: (text: string, tone: ToastTone) => void;
};

/** Shop and layout-editor actions: shown right away, decided by the server. */
export function useLayoutActions({ run, queue, wallet, playerLevel, modeApi, notify }: Deps) {
  const { cafe, ops, push } = queue;
  const { current, back, select, startPlacing, startMove } = modeApi;
  const [history, setHistory] = useState<PastSpot[]>([]);
  const offered = useRef<{ placement: Placement; at: number } | null>(null);

  const affordable = useCallback(
    (furnitureKey: string, copies = 1) => {
      const furniture = findFurniture(furnitureKey);
      if (!furniture) return false;
      const price = priceAt(furniture, playerLevel);
      return wallet[price.currency] - unsavedCost(ops, price.currency, playerLevel) >= price.amount * copies;
    },
    [ops, playerLevel, wallet],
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

  /** The next copy of what was just placed is already in hand. */
  const offerAnother = useCallback(
    ({ furnitureKey, x, y, rotation, restRotation, fromChest }: Placement, placed: LayoutOp) => {
      startPlacing(furnitureKey, { near: { x, y }, rotation: restRotation ?? rotation, fromChest }, applyLayoutOps(cafe, [placed]));
      const next = current();
      offered.current = next.kind === "place" ? { placement: next.placement, at: performance.now() } : null;
    },
    [cafe, current, startPlacing],
  );

  /** Goes on with another copy while the money lasts. */
  const buyAt = useCallback(
    (placement: Placement) => {
      const { furnitureKey, x, y, rotation } = placement;
      const again = affordable(furnitureKey, 2);
      const op = push({ type: "buy", furnitureKey, x, y, rotation });
      if (again) return offerAnother(placement, op);
      notify(`Saldo insuficiente para mais um: ${findFurniture(furnitureKey)?.name ?? "móvel"}.`, "info");
      back();
    },
    [affordable, back, notify, offerAnother, push],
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
      const op = push({ type: "take-out", furnitureKey, x, y, rotation });
      if (left > 1) offerAnother(placement, op);
      else back();
    },
    [back, cafe.stored, notify, offerAnother, push],
  );

  /** A click or button while placing. When it does not fit, the red ghost already says so. */
  const confirmPlacement = useCallback(() => {
    const mode = current();
    if (mode.kind !== "place" || !placementFits(cafe, mode.placement)) return;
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

  const paintItem = useCallback(
    (itemId: string, furnitureKey: string) => {
      if (!isUnsaved(itemId)) push({ type: "paint", itemIds: [itemId], furnitureKey });
    },
    [push],
  );

  /** Every piece of this model in the room gets the color of this one. */
  const paintAllLike = useCallback(
    (furnitureKey: string) => {
      const itemIds = cafe.items.filter((item) => isInAnotherColor(item.furnitureKey, furnitureKey) && !isUnsaved(item.id)).map(({ id }) => id);
      if (itemIds.length > 0) push({ type: "paint", itemIds, furnitureKey });
    },
    [cafe.items, push],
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

  const chooseSurface = useCallback((surfaceKey: string) => void run(() => applySurface(surfaceKey)), [run]);
  const expand = useCallback(() => run(expandCafe), [run]);

  return {
    affordable,
    confirmPlacement,
    grabItem,
    dropItem,
    cancelDrag,
    rotateItem,
    sellItem,
    storeItem,
    paintItem,
    paintAllLike,
    undo,
    clearHistory,
    canUndo: undoStep(cafe, history) !== null,
    chooseSurface,
    expand,
  };
}

export type LayoutActions = ReturnType<typeof useLayoutActions>;
