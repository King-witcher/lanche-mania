"use client";

import type { ReactNode, RefObject } from "react";
import type { SeatSpot } from "@/modules/cafe/client";
import { findFurniture, findRecipe, type HelpReward, messHelpReward, stoveHelpReward, visitorServingXp } from "@/modules/catalog";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { COUNTER_BADGE_CLEARANCE, STOVE_BUBBLE_CLEARANCE } from "../guide/guide-balloon";
import { PriceTag } from "../hud/currency";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";
import { blockText, orderBlock } from "./order-limit";
import { PieceCard } from "./piece-card";
import { refillText } from "./refill-text";
import { messOf, visitClick } from "./visit-click";

type VisitHoverTipProps = {
  snapshot: VisitSnapshot;
  itemId: string;
  /** Where the visitor is sitting. */
  seat: SeatSpot | null;
  nowMs: number;
  scene: RefObject<SceneHandle | null>;
};
type TipText = { title: string; detail?: ReactNode; clearance?: number };

/** What a click does there, while the mouse is on it; nothing over what takes no action. */
export function VisitHoverTip({ snapshot, itemId, seat, nowMs, scene }: VisitHoverTipProps) {
  if (snapshot.host.isResident) return <ResidentPieceTip snapshot={snapshot} itemId={itemId} scene={scene} />;
  const tip = tipText(itemId, snapshot, seat, nowMs);
  if (!tip) return null;
  return (
    <Tip scene={scene} itemId={itemId} clearance={tip.clearance}>
      <p className="gm-title text-base leading-tight">{tip.title}</p>
      {tip.detail && <p className="font-semibold tabular-nums">{tip.detail}</p>}
    </Tip>
  );
}

/** Over any piece: a resident's room is there to be looked at. */
function ResidentPieceTip({ snapshot, itemId, scene }: Pick<VisitHoverTipProps, "snapshot" | "itemId" | "scene">) {
  const { cafe, kitchen, visitor } = snapshot;
  const piece = findFurniture(cafe.items.find(({ id }) => id === itemId)?.furnitureKey ?? "");
  if (!piece) return null;
  const appliance = [...kitchen.stoves, ...kitchen.counters].find(({ id }) => id === itemId);
  const clearance = { stove: STOVE_BUBBLE_CLEARANCE, counter: COUNTER_BADGE_CLEARANCE }[piece.kind as string];
  return (
    <Tip scene={scene} itemId={itemId} clearance={clearance}>
      <PieceCard piece={piece} recipeKey={appliance?.recipeKey} playerLevel={visitor.level} />
    </Tip>
  );
}

type TipProps = Pick<VisitHoverTipProps, "scene" | "itemId"> & { clearance?: number; children: ReactNode };

function Tip({ scene, itemId, clearance, children }: TipProps) {
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={clearance} avoidHud>
      {/* No `gm-pop`: it would bounce at every piece the mouse goes over. */}
      <div role="tooltip" className="gm-frame-wood gm-frame-thin max-w-60 px-1 text-center text-sm">
        {children}
      </div>
    </FollowItem>
  );
}

const Reward = ({ coins, xp }: HelpReward) => (
  <>
    +<PriceTag currency="coins" amount={coins} /> · +{xp} XP
  </>
);

function tipText(itemId: string, snapshot: VisitSnapshot, seat: SeatSpot | null, nowMs: number): TipText | null {
  const { allowance, visitor, kitchen } = snapshot;
  switch (visitClick(itemId, snapshot, nowMs)) {
    case "clean": {
      const clearance = STOVE_BUBBLE_CLEARANCE;
      if (allowance.helpsLeft <= 0) return { title: "Prato estragado", detail: `Mais uma ajuda ${refillText(allowance.helpsRefillAt, nowMs)}`, clearance };
      return { title: "Ajudar: limpar o fogão", detail: <Reward {...stoveHelpReward(visitor.level)} />, clearance };
    }
    case "tidy": {
      if (allowance.helpsLeft <= 0) return { title: "Sujeira", detail: `Mais uma ajuda ${refillText(allowance.helpsRefillAt, nowMs)}` };
      const isTable = messOf(itemId, snapshot)?.on === "table";
      return { title: isTable ? "Ajudar: tirar a louça" : "Ajudar: limpar o chão", detail: <Reward {...messHelpReward(visitor.level)} /> };
    }
    case "order": {
      const counter = kitchen.counters.find(({ id }) => id === itemId);
      const dish = findRecipe(counter?.recipeKey ?? "");
      if (!counter || !dish) return null;
      const clearance = COUNTER_BADGE_CLEARANCE;
      const block = orderBlock(counter, snapshot);
      if (block) return { title: dish.name, detail: blockText(block, snapshot, nowMs), clearance };
      return {
        title: `Pedir ${dish.name}`,
        detail: <>1 porção · <PriceTag currency="coins" amount={counter.pricePerServing} /> · +{visitorServingXp(visitor.level)} XP</>,
        clearance,
      };
    }
    case "sit":
      return { title: seat?.chairId === itemId || seat?.tableId === itemId ? "Ver o cardápio" : "Sentar e ver o cardápio" };
    case "look":
      return null;
  }
}
