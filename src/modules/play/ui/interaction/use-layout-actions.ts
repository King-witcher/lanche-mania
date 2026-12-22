"use client";

import { useCallback, useRef, useState } from "react";
import { findFurniture } from "@/modules/catalog";
import type { WalletView } from "@/modules/economy/client";
import { applySurface, expandCafe } from "../actions";
import type { RunAction } from "../state/use-game";
import type { ToastTone } from "../state/use-toasts";
import { applyLayoutOps, isUnsaved, undoStep, unsavedCost, type PastSpot } from "./layout-ops";
import { placementFits, rotatedInPlace, type Placement } from "./screen-mode";
import type { LayoutQueue } from "./use-layout-queue";
import type { ScreenModeApi } from "./use-screen-mode";

/** A double tap must not buy the copy offered right after a purchase. */
const DOUBLE_TAP_MS = 400;

type Deps = {
  run: RunAction;
  queue: LayoutQueue;
  wallet: WalletView;
  modeApi: ScreenModeApi;
  notify: (text: string, tone: ToastTone) => void;
};

/** Shop and layout-editor actions: shown right away, decided by the server. */
export function useLayoutActions({ run, queue, wallet, modeApi, notify }: Deps) {
  const { cafe, ops, push } = queue;
  const { current, back, select, startBuy, startMove } = modeApi;
  const [history, setHistory] = useState<PastSpot[]>([]);
  const offered = useRef<{ placement: Placement; at: number } | null>(null);

  const affordable = useCallback(
    (furnitureKey: string, copies = 1) => {
      const price = findFurniture(furnitureKey)?.price;
      if (!price) return false;
      return wallet[price.currency] - unsavedCost(ops, price.currency) >= price.amount * copies;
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

  /** After a purchase the next copy is already in hand, while the money lasts. */
  const buyAt = useCallback(
    ({ furnitureKey, x, y, rotation, restRotation }: Placement) => {
      const again = affordable(furnitureKey, 2);
      const op = push({ type: "buy", furnitureKey, x, y, rotation });
      if (again) {
        startBuy(furnitureKey, { near: { x, y }, rotation: restRotation ?? rotation }, applyLayoutOps(cafe, [op]));
        const next = current();
        offered.current = next.kind === "place" ? { placement: next.placement, at: performance.now() } : null;
        return;
      }
      notify(`Saldo insuficiente para mais um: ${findFurniture(furnitureKey)?.name ?? "móvel"}.`, "info");
      back();
    },
    [affordable, back, cafe, current, notify, push, startBuy],
  );

  /** A click or button while placing. When it does not fit, the red ghost already says so. */
  const confirmPlacement = useCallback(() => {
    const mode = current();
    if (mode.kind !== "place" || !placementFits(cafe, mode.placement)) return;
    // The mouse moves the copy to the clicked tile first, so quick clicks on different tiles all count.
    const untouched = mode.placement === offered.current?.placement;
    if (untouched && performance.now() - offered.current!.at < DOUBLE_TAP_MS) return;
    if (!mode.placement.movingItemId) return buyAt(mode.placement);
    moveTo(mode.placement);
    back();
  }, [back, buyAt, cafe, current, moveTo]);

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
      select(itemId);
      const turned = rotatedInPlace(cafe, item);
      if (turned) moveTo(turned);
      else notify("Sem espaço para girar aqui. Leve o móvel para um lugar mais livre.", "info");
    },
    [cafe, moveTo, notify, select],
  );

  const sellItem = useCallback(
    (itemId: string) => {
      if (!isUnsaved(itemId)) push({ type: "sell", itemId });
      select(null);
    },
    [push, select],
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
  const expand = useCallback(() => void run(expandCafe), [run]);

  return {
    affordable,
    confirmPlacement,
    grabItem,
    dropItem,
    cancelDrag,
    rotateItem,
    sellItem,
    undo,
    clearHistory,
    canUndo: undoStep(cafe, history) !== null,
    chooseSurface,
    expand,
  };
}

export type LayoutActions = ReturnType<typeof useLayoutActions>;
