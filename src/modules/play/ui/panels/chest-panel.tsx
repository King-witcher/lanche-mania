"use client";

import { findFurniture, isTrophy } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { pieceNameOf } from "../gifts/gift-text";
import { roomSpaceFor } from "../interaction/room-space";
import { roomFullText } from "../room-space-text";
import { sellVerb } from "../edit/sell-verb";
import { cx, ui } from "../theme";
import { BoardCard } from "./shop/board-card";
import { FurnitureDetails, furnitureGain } from "./shop/furniture-tab";
import { FurnitureArt } from "../kit/item-art";
import { PanelShell } from "../kit/panel-shell";
import { PieceBenefit } from "./shop/piece-benefit";
import { CardText, ShopGrid } from "./shop/shop-card";

type ChestPanelProps = {
  /** Its room and chest already show the changes still on their way to the server. */
  snapshot: Pick<GameSnapshot, "cafe" | "gifts" | "dining" | "progress" | "serverNow">;
  onPlace: (furnitureKey: string) => void;
  onSell: (furnitureKey: string) => void;
  onClose: () => void;
};

/** What the player put away or was given: one card per kind of piece, free to put in the room, or to sell. */
export function ChestPanel({ onClose, ...props }: ChestPanelProps) {
  const isEmpty = props.snapshot.cafe.stored.length === 0;
  return (
    <PanelShell title="Baú" wide={!isEmpty} onClose={onClose}>
      {isEmpty ? (
        <p className="py-6 text-center">O baú está vazio. Para guardar um móvel, toque nele na sala e escolha “Guardar”.</p>
      ) : (
        <>
          <p className={cx("mb-2.5 text-sm", ui.muted)}>Colocar de volta na sala é grátis.</p>
          <StoredPieces {...props} />
        </>
      )}
    </PanelShell>
  );
}

function StoredPieces({ snapshot, onPlace, onSell }: Omit<ChestPanelProps, "onClose">) {
  const { cafe: room, gifts, dining, progress, serverNow } = snapshot;
  const waiters = dining.waiters.length;
  return (
    <ShopGrid>
      {room.stored.map(({ furnitureKey, quantity }) => {
        const furniture = findFurniture(furnitureKey);
        if (!furniture) return null;
        const name = pieceNameOf(furniture, gifts.keepsakes);
        const fullName = `${name}${furniture.color ? ` (${furniture.color.name.toLowerCase()})` : ""}`;
        const gain = furnitureGain(furniture, room, serverNow);
        const space = roomSpaceFor(room, furnitureKey, waiters);
        const roomFull = space.kind === "full" ? roomFullText(furniture.kind, space.limit, { waiters, level: progress.level }) : null;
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
