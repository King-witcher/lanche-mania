"use client";

import type { RefObject } from "react";
import { type PlacedItemView, seating } from "@/modules/cafe/client";
import { findFurniture } from "@/modules/catalog";
import { pieceNameOf, plaqueText } from "../gifts/gift-text";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { SEAT_PROBLEM_TEXT } from "../format";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";
import { cx, ui } from "../theme";
import { canLookBetter, decorInRoomText } from "./decor-in-room";

type PieceHoverTipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  /** The right click has something to offer there. */
  hasMenu: boolean;
  scene: RefObject<SceneHandle | null>;
};

/** What a piece that neither cooks nor serves is for, while the mouse is on it: the short version of `ItemTooltip`. Of its looks, only that it could be better. */
export function PieceHoverTip({ snapshot, itemId, hasMenu, scene }: PieceHoverTipProps) {
  const item = snapshot.cafe.items.find(({ id }) => id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const { cafe, progress, serverNow, gifts, neighbors, player } = snapshot;
  const plaque = plaqueText(furniture.key, gifts.keepsakes, { neighbors, myId: player.id });
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} avoidHud>
      {/* No `gm-pop`: it would bounce at every piece the mouse goes over. */}
      <div role="tooltip" className="gm-frame-wood gm-frame-thin max-w-60 px-1 text-center text-sm">
        <p className="gm-title text-base leading-tight">{pieceNameOf(furniture, gifts.keepsakes)}</p>
        {plaque && <p className="font-semibold wrap-anywhere">{plaque}</p>}
        <SeatLine cafe={cafe} item={item} />
        {canLookBetter(furniture, progress.level) && <p className={ui.muted}>{decorInRoomText(furniture, cafe, serverNow)}</p>}
        {hasMenu && <p className={cx("text-xs", ui.muted)}>Botão direito: mais opções</p>}
      </div>
    </FollowItem>
  );
}

function SeatLine({ cafe, item }: { cafe: GameSnapshot["cafe"]; item: PlacedItemView }) {
  if (item.kind !== "chair" && item.kind !== "table") return null;
  const { chairs } = seating(cafe);
  if (item.kind === "table") {
    const seats = [...chairs.values()].filter((chair) => chair.seat && chair.tableId === item.id).length;
    return <p className="font-semibold">{seats === 1 ? "1 lugar" : `${seats} lugares`}</p>;
  }
  const chair = chairs.get(item.id);
  if (!chair) return null;
  return chair.seat ? (
    <p className="font-semibold">Conta como lugar</p>
  ) : (
    <p className="text-[#8a2a24]">{SEAT_PROBLEM_TEXT[chair.problem]}</p>
  );
}
