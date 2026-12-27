"use client";

import type { ReactNode, RefObject } from "react";
import type { SeatSpot } from "@/modules/cafe/client";
import { findFurniture, findRecipe, type HelpReward, messHelpReward, stoveHelpReward, visitorServingXp } from "@/modules/catalog";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { useNow } from "../clock/use-clock";
import { pieceNameOf, plaqueText } from "../gifts/gift-text";
import { COUNTER_BADGE_CLEARANCE, STOVE_BUBBLE_CLEARANCE } from "../guide/guide-balloon";
import { HoverTag } from "../hud/hover-tag";
import { PriceTag } from "../kit/currency";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";
import { cx } from "../theme";
import { blockText, orderBlock } from "./order-limit";
import { PieceCard } from "./piece-card";
import { refillText } from "./refill-text";
import { messOf, visitClick } from "./visit-click";

type VisitHoverTipProps = {
  snapshot: VisitSnapshot;
  itemId: string;
  /** Where the visitor is sitting. */
  seat: SeatSpot | null;
  scene: RefObject<SceneHandle | null>;
};
type TipText = { title: string; detail?: ReactNode; clearance?: number };

/** What a click does there, while the mouse is on it. Over what takes no action, nothing, unless the piece itself is to be looked at: a present, or anything at a resident's. */
export function VisitHoverTip({ snapshot, itemId, seat, scene }: VisitHoverTipProps) {
  const nowMs = useNow();
  const tip = tipText(itemId, snapshot, seat, nowMs);
  const piece = snapshot.host.isResident
    ? findFurniture(snapshot.cafe.items.find(({ id }) => id === itemId)?.furnitureKey ?? "")
    : undefined;
  if (!tip && !piece) return null;
  const clearance = tip?.clearance ?? (piece?.kind === "stove" ? STOVE_BUBBLE_CLEARANCE : undefined);
  const detail = tip?.detail && <p className="font-semibold tabular-nums">{tip.detail}</p>;
  if (tip && !piece) {
    return (
      <HoverTag scene={scene} itemId={itemId} clearance={clearance} title={tip.title}>
        {detail}
      </HoverTag>
    );
  }
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={clearance} avoidHud>
      {/* No `gm-pop`: it would bounce at every piece the mouse goes over. */}
      <div role="tooltip" className="gm-frame-wood gm-frame-thin max-w-60 px-1 text-center text-sm">
        {tip && <p className="gm-title text-base leading-tight">{tip.title}</p>}
        {detail}
        {piece && (
          <div className={cx(tip && "mt-1 border-t border-current/20 pt-1")}>
            <PieceCard
              piece={piece}
              recipeKey={snapshot.kitchen.stoves.find(({ id }) => id === itemId)?.recipeKey}
              playerLevel={snapshot.visitor.level}
            />
          </div>
        )}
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
    case "look": {
      const piece = findFurniture(snapshot.cafe.items.find(({ id }) => id === itemId)?.furnitureKey ?? "");
      const plaque = piece && plaqueText(piece.key, snapshot.keepsakes, { neighbors: snapshot.neighbors, myId: visitor.player.id });
      return plaque ? { title: pieceNameOf(piece, snapshot.keepsakes), detail: plaque } : null;
    }
  }
}
