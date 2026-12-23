"use client";

import { useEffect, useMemo, useState } from "react";
import { findSupply, type Supply } from "@/modules/catalog";
import { quantityOf } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { supplyTargets, type SupplyTargets } from "./supply-targets";
import type { KitchenActions } from "./use-kitchen-actions";
import type { ScreenModeApi } from "./use-screen-mode";
import { type SeasonAmount, useSeasonAmount } from "./use-season-amount";

type Deps = { snapshot: GameSnapshot; nowMs: number; pending: boolean; modeApi: ScreenModeApi; kitchen: KitchenActions };

/** The seasoning or potion the player picked up in the pantry, to use with a click on each counter or stove. */
export type SupplyInHand = {
  supply: Supply;
  quantity: number;
  targets: SupplyTargets;
  applyTo: (itemId: string) => void;
};

type SupplyUse = { supply: Supply; itemId: string; amount: SeasonAmount };

/** Null with empty hands. The player puts it down by hand, or it goes when there is none left or nowhere to use it. */
export function useSupplyInHand({ snapshot: { kitchen: view, pantry }, nowMs, pending, modeApi, kitchen }: Deps): SupplyInHand | null {
  const { mode, back } = modeApi;
  const { amount } = useSeasonAmount();
  const supply = mode.kind === "use" ? findSupply(mode.supplyKey) : undefined;
  const quantity = supply ? quantityOf(pantry, supply.key) : 0;
  const targets = useMemo(() => (supply ? supplyTargets(supply, view, nowMs) : {}), [supply, view, nowMs]);

  const isOver = mode.kind === "use" && (quantity === 0 || Object.keys(targets).length === 0);
  useEffect(() => {
    if (isOver) back();
  }, [isOver, back]);

  // One action goes at a time, and seasoning a row of counters takes quick clicks: the next ones wait here.
  const [waiting, setWaiting] = useState<readonly SupplyUse[]>([]);
  useEffect(() => {
    const [next, ...rest] = waiting;
    if (!next || pending) return;
    setWaiting(rest);
    const { supply, itemId, amount } = next;
    // The clicks before it may have used it up.
    if (quantityOf(pantry, supply.key) === 0 || !(itemId in supplyTargets(supply, view, nowMs))) return;
    const stove = view.stoves.find(({ id }) => id === itemId);
    void (stove ? kitchen.speedUp(stove, supply.key) : kitchen.season(itemId, supply.key, amount));
  }, [waiting, pending, pantry, view, nowMs, kitchen]);

  if (!supply) return null;
  const applyTo = (itemId: string) => {
    if (itemId in targets) setWaiting((uses) => [...uses, { supply, itemId, amount }]);
  };
  return { supply, quantity, targets, applyTo };
}
