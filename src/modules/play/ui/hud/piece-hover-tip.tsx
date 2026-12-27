"use client";

import type { RefObject } from "react";
import { type PlacedItemView, seating } from "@/modules/cafe/client";
import { findFurniture } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { SEAT_PROBLEM_TEXT } from "../format";
import { pieceNameOf, plaqueText } from "../gifts/gift-text";
import type { SceneHandle } from "../scene/types";
import { HoverTag } from "./hover-tag";

type PieceHoverTipProps = {
  snapshot: GameSnapshot;
  itemId: string;
  scene: RefObject<SceneHandle | null>;
};

/** The name of a piece that neither cooks nor serves, while the mouse is on it, and what cannot be seen in it: who gave it, or why a chair is no seat. The rest is in `ItemTooltip`. */
export function PieceHoverTip({ snapshot, itemId, scene }: PieceHoverTipProps) {
  const item = snapshot.cafe.items.find(({ id }) => id === itemId);
  const furniture = item && findFurniture(item.furnitureKey);
  if (!item || !furniture) return null;
  const { cafe, gifts, neighbors, player } = snapshot;
  const plaque = plaqueText(furniture.key, gifts.keepsakes, { neighbors, myId: player.id });
  return (
    <HoverTag scene={scene} itemId={itemId} title={pieceNameOf(furniture, gifts.keepsakes)}>
      {plaque && <p className="font-semibold wrap-anywhere">{plaque}</p>}
      {item.kind === "chair" && <SeatProblemLine cafe={cafe} chair={item} />}
    </HoverTag>
  );
}

/** Being a seat is what is expected of a chair: only the ones that are not have something to say. */
function SeatProblemLine({ cafe, chair }: { cafe: GameSnapshot["cafe"]; chair: PlacedItemView }) {
  const status = seating(cafe).chairs.get(chair.id);
  if (!status || status.seat) return null;
  return <p className="font-semibold text-[#ffb9a8]">{SEAT_PROBLEM_TEXT[status.problem]}</p>;
}
