"use client";

import type { VisitSnapshot } from "../../application/visit-snapshot";
import type { SceneCallbacks, ScreenPoint } from "../scene/types";
import { refillText } from "./refill-text";
import { stoveHelpAt } from "./stove-help";
import type { VisitActions } from "./use-visit-actions";
import type { VisitOverlay } from "./visit-overlay";

type Deps = {
  snapshot: VisitSnapshot;
  nowMs: number;
  pending: boolean;
  actions: VisitActions;
  setOverlay: (overlay: VisitOverlay) => void;
  notify: (text: string) => void;
  goTo: (neighborId: string) => void;
};

/**
 * What a click means in a neighbor's café: a filled counter opens the order
 * dialog; a stove that needs a hand (preparing or spoiled) is helped right
 * away, like in the own kitchen; anything else shows what it is.
 */
export function useVisitHandlers({ snapshot, nowMs, pending, actions, setOverlay, notify, goTo }: Deps): SceneCallbacks {
  const tip = (itemId: string, screen: ScreenPoint) => setOverlay({ kind: "item-tip", itemId, screen });

  const clickStove = (itemId: string, screen: ScreenPoint) => {
    const stove = snapshot.kitchen.stoves.find((s) => s.id === itemId);
    if (!stove) return;
    const help = stoveHelpAt(stove, nowMs);
    if (!help) return tip(itemId, screen);
    if (pending) return;
    const { allowance, host } = snapshot;
    if (allowance.helpsLeft <= 0) {
      return notify(
        `Você já ajudou ${host.displayName} bastante. Mais uma ajuda ${refillText(allowance.helpsRefillAt, nowMs)}.`,
      );
    }
    setOverlay(null);
    void actions.help(stove.id, help);
  };

  const clickCounter = (itemId: string, screen: ScreenPoint) => {
    const counter = snapshot.kitchen.counters.find((c) => c.id === itemId);
    if (counter?.recipeKey && counter.servings > 0) setOverlay({ kind: "order", counterId: itemId });
    else tip(itemId, screen);
  };

  return {
    onItemClick: (itemId, screen) => {
      const item = snapshot.cafe.items.find((i) => i.id === itemId);
      if (item?.kind === "stove") clickStove(itemId, screen);
      else if (item?.kind === "counter") clickCounter(itemId, screen);
      else if (item) tip(itemId, screen);
    },
    onTileClick: () => setOverlay(null),
    onNeighborClick: goTo,
  };
}
