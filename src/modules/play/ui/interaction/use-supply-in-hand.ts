"use client";

import { useEffect } from "react";
import { findSupply, type Supply } from "@/modules/catalog";
import { quantityOf } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sameContent } from "../clock/now-reader";
import { useClock, useNowValue } from "../clock/use-clock";
import { supplyTargets, type SupplyTargets } from "./supply-targets";
import type { KitchenActions } from "./use-kitchen-actions";
import type { ScreenModeApi } from "./use-screen-mode";
import { useSeasonAmount } from "./use-season-amount";

type Deps = {
  snapshot: GameSnapshot;
  /** The last one the server sent, even before React draws it. */
  latest: () => GameSnapshot;
  modeApi: ScreenModeApi;
  kitchen: KitchenActions;
  /** The dishes the player has just served may still be on their way to the counters they click. */
  dishesServed: () => Promise<void>;
};

/** The seasoning or potion the player picked up in the pantry, to use with a click on each counter or stove. */
export type SupplyInHand = {
  supply: Supply;
  quantity: number;
  targets: SupplyTargets;
  applyTo: (itemId: string) => Promise<void>;
};

const NOWHERE: SupplyTargets = {};

/** Null with empty hands. The player puts it down by hand, or it goes when there is none left or nowhere to use it. */
export function useSupplyInHand({ snapshot: { kitchen: view, pantry }, latest, modeApi, kitchen, dishesServed }: Deps): SupplyInHand | null {
  const { mode, back } = modeApi;
  const { amount } = useSeasonAmount();
  const clock = useClock();
  const supply = mode.kind === "use" ? findSupply(mode.supplyKey) : undefined;
  const quantity = supply ? quantityOf(pantry, supply.key) : 0;
  const targets = useNowValue((nowMs) => (supply ? supplyTargets(supply, view, nowMs) : NOWHERE), sameContent);

  const isOver = mode.kind === "use" && (quantity === 0 || Object.keys(targets).length === 0);
  useEffect(() => {
    if (isOver) back();
  }, [isOver, back]);

  if (!supply) return null;
  const applyTo = async (itemId: string) => {
    if (!(itemId in targets)) return;
    // Seasoning a row of counters takes quick clicks: the ones before this may have used it up.
    const stillApplies = () => {
      const now = latest();
      return quantityOf(now.pantry, supply.key) > 0 && itemId in supplyTargets(supply, now.kitchen, clock.now());
    };
    const stove = view.stoves.find(({ id }) => id === itemId);
    await dishesServed();
    await (stove ? kitchen.speedUp(stove, supply.key, stillApplies) : kitchen.season(itemId, supply.key, amount, stillApplies));
  };
  return { supply, quantity, targets, applyTo };
}
