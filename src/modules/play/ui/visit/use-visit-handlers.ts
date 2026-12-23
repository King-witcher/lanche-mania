"use client";

import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import { isWallPiece } from "@/modules/cafe/client";
import { cafeTitle } from "../../application/cafe-title";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import type { SceneCallbacks } from "../scene/types";
import { refillText } from "./refill-text";
import { takesHelpAt } from "./stove-help";
import type { WalkTo } from "./use-stroll";
import type { VisitActions } from "./use-visit-actions";
import type { VisitOverlay } from "./visit-overlay";

type Deps = {
  snapshot: VisitSnapshot;
  nowMs: number;
  actions: VisitActions;
  walkTo: WalkTo;
  setOverlay: Dispatch<SetStateAction<VisitOverlay>>;
  notify: (text: string) => void;
  goTo: (neighborId: string) => void;
};

/**
 * What a click means in a neighbor's café: the visitor walks there first, and
 * only then something happens. A filled counter opens the order dialog; a stove
 * with a spoiled dish is cleaned right away, like in the own kitchen; anything
 * else just shows what it is. While the café is closed they stay at the door.
 */
export function useVisitHandlers(deps: Deps): SceneCallbacks {
  const { setOverlay, goTo } = deps;
  /** The café goes on while the visitor walks: what they do on arrival looks at it again. */
  const latest = useRef(deps);
  useEffect(() => {
    latest.current = deps;
  });

  const isClosed = (): boolean => {
    const { snapshot, notify } = latest.current;
    if (snapshot.dining.opening.isOpen) return false;
    notify(`${cafeTitle(snapshot.host)} está fechada. Espere na porta até ela abrir.`);
    return true;
  };

  const cleanStove = async (stoveId: string) => {
    const { snapshot, nowMs, notify, walkTo } = latest.current;
    const { allowance, host } = snapshot;
    if (allowance.helpsLeft <= 0) {
      return notify(`Você já ajudou ${host.displayName} bastante. Mais uma ajuda ${refillText(allowance.helpsRefillAt, nowMs)}.`);
    }
    setOverlay(null);
    if (await walkTo({ to: "item", itemId: stoveId })) await latest.current.actions.help(stoveId);
  };

  const openCounter = async (counterId: string) => {
    setOverlay(null);
    // Whatever the player opened on the way stays.
    if (await latest.current.walkTo({ to: "item", itemId: counterId })) setOverlay((open) => open ?? { kind: "order", counterId });
  };

  const lookAt = (itemId: string, furnitureKey: string) => {
    setOverlay({ kind: "item-tip", itemId });
    if (!isWallPiece(furnitureKey)) void latest.current.walkTo({ to: "item", itemId });
  };

  return {
    onItemClick: (itemId) => {
      if (isClosed()) return;
      const { snapshot, nowMs } = latest.current;
      const item = snapshot.cafe.items.find((i) => i.id === itemId);
      const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
      const counter = snapshot.kitchen.counters.find((c) => c.id === itemId);
      if (stove && takesHelpAt(stove, nowMs)) void cleanStove(itemId);
      else if (counter?.recipeKey && counter.servings > 0) void openCounter(itemId);
      else if (item) lookAt(itemId, item.furnitureKey);
    },
    onTileClick: ({ x, y }) => {
      setOverlay(null);
      if (!isClosed()) void latest.current.walkTo({ to: "cell", x, y });
    },
    onNeighborClick: goTo,
  };
}
