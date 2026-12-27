"use client";

import { findFurniture, isTrophy } from "@/modules/catalog";
import type { CafeView, StoredFurniture } from "@/modules/cafe/client";
import type { KeepsakeView } from "@/modules/social/client";
import { pieceNameOf } from "../../gifts/gift-text";
import { roomSpaceFor } from "../../interaction/room-space";
import { roomFullText } from "../../room-space-text";
import { sellVerb } from "../../edit/sell-verb";
import { cx, ui } from "../../theme";
import { BoardCard } from "./board-card";
import { FurnitureDetails, furnitureGain } from "./furniture-tab";
import { FurnitureArt } from "../../kit/item-art";
import { PieceBenefit } from "./piece-benefit";
import { CardText, ShopGrid } from "./shop-card";

type ChestTabProps = {
  stored: readonly StoredFurniture[];
  /** A piece may have the name that whoever gave it chose. */
  keepsakes: readonly KeepsakeView[];
  room: CafeView;
  waiters: number;
  playerLevel: number;
  nowMs: number;
  onPlace: (furnitureKey: string) => void;
  onSell: (furnitureKey: string) => void;
};

/** What the player put away: one card per kind of piece, free to put back in the room, or to sell. */
export function ChestTab({ stored, keepsakes, room, waiters, playerLevel, nowMs, onPlace, onSell }: ChestTabProps) {
  if (stored.length === 0) {
    return (
      <p className="py-10 text-center text-[#4a2e1b]/80">
        O baú está vazio. Para guardar um móvel, clique nele, escolha “Editar móvel” e depois “Guardar”.
      </p>
    );
  }
  return (
    <ShopGrid>
      {stored.map(({ furnitureKey, quantity }) => {
        const furniture = findFurniture(furnitureKey);
        if (!furniture) return null;
        const name = pieceNameOf(furniture, keepsakes);
        const fullName = `${name}${furniture.color ? ` (${furniture.color.name.toLowerCase()})` : ""}`;
        const gain = furnitureGain(furniture, room, nowMs);
        const space = roomSpaceFor(room, furnitureKey, waiters);
        const roomFull = space.kind === "full" ? roomFullText(furniture.kind, space.limit, { waiters, level: playerLevel }) : null;
        const details = <FurnitureDetails furniture={furniture} room={room} gain={gain} roomFull={roomFull} />;
        return (
          <BoardCard key={furnitureKey} name={name} details={details}>
            <span className="gm-title absolute top-2 left-3 text-lg">×{quantity}</span>
            <div className="grid h-24 place-items-center">
              <FurnitureArt furniture={furniture} />
            </div>
            <CardText name={name} gain={gain} benefit={<PieceBenefit furniture={furniture} />} />
            <button
              type="button"
              onClick={() => onPlace(furnitureKey)}
              disabled={roomFull !== null}
              title={roomFull ?? undefined}
              aria-label={`Colocar ${fullName} na sala`}
              className={cx(ui.button, ui.mint, "mt-auto w-full max-w-36")}
            >
              {roomFull ? "Sala cheia" : space.kind === "replace" ? "Trocar na sala" : "Colocar"}
            </button>
            {!isTrophy(furnitureKey) && (
              <button
                type="button"
                onClick={() => onSell(furnitureKey)}
                aria-label={`${sellVerb(furnitureKey)} ${fullName}`}
                className={cx(ui.button, ui.wood, "mt-1.5 w-full max-w-36")}
              >
                {sellVerb(furnitureKey)}
              </button>
            )}
          </BoardCard>
        );
      })}
    </ShopGrid>
  );
}
