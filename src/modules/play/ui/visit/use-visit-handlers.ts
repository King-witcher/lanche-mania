"use client";

import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import { isWallPiece } from "@/modules/cafe/client";
import { canTalkToNeighbors, messages } from "@/modules/social/client";
import { cafeTitle } from "../../application/cafe-title";
import type { StrollTarget } from "../../application/presence";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { LETTERS_LOCKED_TEXT } from "../letters/letter-text";
import type { SceneCallbacks } from "../scene/types";
import { blockText, orderBlock } from "./order-limit";
import { refillText } from "./refill-text";
import type { Meal } from "./use-meal";
import type { WalkTo } from "../presence/use-stroll";
import type { Table } from "./use-table";
import type { VisitActions } from "./use-visit-actions";
import { messOf, visitClick } from "./visit-click";
import type { VisitOverlay } from "./visit-overlay";

type Deps = {
  snapshot: VisitSnapshot;
  nowMs: number;
  actions: VisitActions;
  walkTo: WalkTo;
  table: Table;
  meal: Meal;
  setOverlay: Dispatch<SetStateAction<VisitOverlay>>;
  speak: () => void;
  onItemHover: (itemId: string | null) => void;
  notify: (text: string) => void;
  goTo: (neighborId: string) => void;
};

/**
 * What a click means in a neighbor's café (`visitClick`): the visitor walks
 * there first, and only then something happens. A chair or a table opens the
 * menu; a counter with food skips it and orders one serving to the table; a
 * stove with a spoiled dish is cleaned right away, like in the own kitchen, and so is a mess.
 * While the café is closed they stay at the door; while they eat, at the table.
 */
export function useVisitHandlers(deps: Deps): SceneCallbacks {
  const { setOverlay, speak, onItemHover, goTo } = deps;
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

  const hasNoHelpsLeft = (): boolean => {
    const { snapshot, nowMs, notify } = latest.current;
    const { allowance, host } = snapshot;
    if (allowance.helpsLeft > 0) return false;
    notify(`Você já ajudou ${host.displayName} bastante. Mais uma ajuda ${refillText(allowance.helpsRefillAt, nowMs)}.`);
    return true;
  };

  const cleanStove = async (stoveId: string) => {
    if (hasNoHelpsLeft()) return;
    if (await latest.current.walkTo({ to: "item", itemId: stoveId })) await latest.current.actions.help(stoveId);
  };

  const tidy = async (itemId: string) => {
    const mess = messOf(itemId, latest.current.snapshot);
    if (!mess || hasNoHelpsLeft()) return;
    const spot: StrollTarget = mess.on === "table" ? { to: "item", itemId: mess.tableId } : { to: "cell", ...mess.cell };
    if (await latest.current.walkTo(spot)) await latest.current.actions.cleanMess(mess);
  };

  const orderOne = (counterId: string) => {
    const { snapshot, nowMs, notify, table } = latest.current;
    const counter = snapshot.kitchen.counters.find(({ id }) => id === counterId);
    if (!counter) return;
    const block = orderBlock(counter, snapshot);
    if (block) return notify(blockText(block, snapshot, nowMs));
    void table.order(counterId);
  };

  const sitDown = async (itemId: string) => {
    const isSeated = await latest.current.table.sitAt(itemId);
    // A resident serves no visitors. Whatever the player opened on the way stays.
    if (isSeated && !latest.current.snapshot.host.isResident) setOverlay((open) => open ?? { kind: "menu" });
  };

  const lookAt = (itemId: string) => {
    const item = latest.current.snapshot.cafe.items.find(({ id }) => id === itemId);
    if (!item) return;
    setOverlay({ kind: "item-tip", itemId });
    if (!isWallPiece(item.furnitureKey)) void latest.current.walkTo({ to: "item", itemId });
  };

  return {
    onItemClick: (itemId) => {
      if (isClosed() || latest.current.meal.holds()) return;
      setOverlay(null);
      const { snapshot, nowMs } = latest.current;
      switch (visitClick(itemId, snapshot, nowMs)) {
        case "clean":
          return void cleanStove(itemId);
        case "tidy":
          return void tidy(itemId);
        case "order":
          return orderOne(itemId);
        case "sit":
          return void sitDown(itemId);
        case "look":
          return lookAt(itemId);
      }
    },
    onItemHover,
    onTileClick: ({ x, y }) => {
      setOverlay(null);
      if (!isClosed() && !latest.current.meal.holds()) void latest.current.walkTo({ to: "cell", x, y });
    },
    // It is outside: open or closed, eating or not, the visitor writes from where they are.
    onMailboxClick: () => {
      const { snapshot, notify } = latest.current;
      if (canTalkToNeighbors(snapshot.visitor.level)) setOverlay({ kind: "write-letter", toId: snapshot.host.id });
      else notify(LETTERS_LOCKED_TEXT);
    },
    // At the door or eating too.
    onMeClick: () => {
      const { snapshot, notify } = latest.current;
      setOverlay(null);
      if (canTalkToNeighbors(snapshot.visitor.level)) speak();
      else notify(messages["social.speech_locked"]);
    },
    onNeighborClick: goTo,
  };
}
