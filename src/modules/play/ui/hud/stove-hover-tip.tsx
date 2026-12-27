"use client";

import type { RefObject } from "react";
import { findFurniture, findRecipe } from "@/modules/catalog";
import { formatDuration, hasCounterFor, msUntilReady, msUntilSpoiled, stoveStatusAt, type KitchenView, type StoveView } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useNowValue } from "../clock/use-clock";
import { STOVE_BUBBLE_CLEARANCE } from "../guide/guide-balloon";
import type { SceneHandle } from "../scene/types";
import { HoverTag } from "./hover-tag";

type StoveHoverTipProps = {
  snapshot: Pick<GameSnapshot, "cafe" | "kitchen">;
  itemId: string;
  scene: RefObject<SceneHandle | null>;
};

/** What the bubble over a stove leaves out, while the mouse is on it: the dish by name and the time left. */
export function StoveHoverTip({ snapshot: { cafe, kitchen }, itemId, scene }: StoveHoverTipProps) {
  const stove = kitchen.stoves.find(({ id }) => id === itemId);
  const item = cafe.items.find(({ id }) => id === itemId);
  if (!stove || !item) return null;
  const dish = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;

  return (
    <HoverTag
      scene={scene}
      itemId={itemId}
      clearance={STOVE_BUBBLE_CLEARANCE}
      title={dish?.name ?? findFurniture(item.furnitureKey)?.name}
    >
      <StatusLine stove={stove} kitchen={kitchen} />
    </HoverTag>
  );
}

function StatusLine({ stove, kitchen }: { stove: StoveView; kitchen: KitchenView }) {
  return <p className="font-semibold tabular-nums">{useNowValue((nowMs) => statusText(stove, kitchen, nowMs))}</p>;
}

function statusText(stove: StoveView, { counters }: KitchenView, nowMs: number): string {
  switch (stoveStatusAt(stove, nowMs)) {
    case "empty":
      return "Livre";
    case "cooking":
      return `Pronto em ${formatDuration(msUntilReady(stove, nowMs) ?? 0)}`;
    case "ready": {
      const spoils = `estraga em ${formatDuration(msUntilSpoiled(stove, nowMs) ?? 0)}`;
      const stuck = stove.recipeKey !== null && !hasCounterFor(counters, stove.recipeKey);
      return stuck ? `Sem balcão livre: ${spoils}` : `Pronto: ${spoils}`;
    }
    case "spoiled":
      return "Estragou: clique para limpar";
  }
}
