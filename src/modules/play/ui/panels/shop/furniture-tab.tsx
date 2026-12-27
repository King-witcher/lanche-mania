"use client";

import { useState } from "react";
import type { CafeView, RoomPieces } from "@/modules/cafe/client";
import { colorsOf, FURNITURE, eventCollectionOf, stoveUpgradeOf, styleLine, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { ColorSwatches } from "../../color-swatches";
import { roomSpaceFor } from "../../interaction/room-space";
import { roomFullText } from "../../room-space-text";
import { canAfford } from "../../kit/afford";
import { type DecorGain, decorGain } from "./decor-gain";
import { FurnitureArt } from "../../kit/item-art";
import { PieceBenefit } from "./piece-benefit";
import { setLines } from "./set-lines";
import { SetList } from "./set-list";
import { shopShelf } from "./shelf";
import { ShopCard, ShopGrid } from "./shop-card";

type FurnitureTabProps = {
  snapshot: GameSnapshot;
  kind: FurnitureKind;
  /** The current mission asks for this kind of furniture. */
  wanted: boolean;
  onBuy: (furnitureKey: string) => void;
};

export function FurnitureTab({ snapshot, kind, wanted, onBuy }: FurnitureTabProps) {
  const shelf = shopShelf(FURNITURE.filter((f) => f.kind === kind), snapshot.progress.level);
  const roomFull = shelf.length > 0 ? roomFullIn(snapshot, shelf[0]) : null;
  return (
    <>
      {roomFull && <p className="mb-2.5 text-sm font-bold text-[#c2403c]">{roomFull}</p>}
      <ShopGrid>
        {shelf.map((furniture) => (
          <FurnitureCard key={furniture.key} snapshot={snapshot} furniture={furniture} wanted={wanted} onBuy={onBuy} />
        ))}
      </ShopGrid>
    </>
  );
}

/** Why one more of this piece does not go in the room; null when it does. */
function roomFullIn({ cafe, dining, progress: { level } }: GameSnapshot, { key, kind }: Furniture): string | null {
  const waiters = dining.waiters.length;
  const space = roomSpaceFor(cafe, key, waiters);
  return space.kind === "free" ? null : roomFullText(kind, space.limit, { waiters, level });
}

type FurnitureCardProps = Pick<FurnitureTabProps, "snapshot" | "onBuy"> & { furniture: Furniture; wanted?: boolean };

export function FurnitureCard({ snapshot, furniture: piece, wanted, onBuy }: FurnitureCardProps) {
  const [furniture, setFurniture] = useState(piece);
  const colors = colorsOf(piece);
  const { level } = snapshot.progress;
  const { price } = furniture;
  const gain = furnitureGain(furniture, snapshot.cafe, snapshot.serverNow);
  const roomFull = roomFullIn(snapshot, furniture);
  return (
    <ShopCard
      name={furniture.name}
      gain={gain}
      benefit={<PieceBenefit furniture={furniture} />}
      details={<FurnitureDetails furniture={furniture} room={snapshot.cafe} gain={gain} roomFull={roomFull} />}
      art={<FurnitureArt furniture={furniture} />}
      colors={colors.length > 0 && <ColorSwatches pieces={colors} current={furniture.key} label={furniture.name} onChoose={setFurniture} />}
      price={price}
      unlockLevel={furniture.unlockLevel}
      playerLevel={level}
      affordable={canAfford(snapshot.wallet, price)}
      actionLabel="Comprar"
      wanted={wanted}
      roomFull={roomFull !== null}
      onAction={() => onBuy(furniture.key)}
    />
  );
}

/** What one more of this piece adds to the room of the player. */
export function furnitureGain(furniture: Furniture, { decor, items }: Pick<CafeView, "decor" | "items">, nowMs: number): DecorGain {
  const inRoom = items.some(({ furnitureKey }) => furnitureKey === furniture.key);
  return decorGain(furniture, decor, inRoom, nowMs);
}

type FurnitureDetailsProps = { furniture: Furniture; room: Pick<RoomPieces, "items">; gain: DecorGain; roomFull?: string | null };

/** What the card leaves out. The size only matters when it is not the usual single tile. */
export function FurnitureDetails({ furniture, room, gain, roomFull }: FurnitureDetailsProps) {
  const { key, kind, size, line } = furniture;
  const event = eventCollectionOf(key);
  const isBig = size.width * size.depth > 1;
  return (
    <>
      {roomFull && <p className="font-bold">{roomFull}</p>}
      {line && <p>{styleLine(line).name}</p>}
      {event && <p>{event.name}</p>}
      <p>{gain.text}</p>
      {isBig && <p>{kind === "wall_decor" ? `Ocupa ${size.width} casas` : `Ocupa ${size.width}×${size.depth}`}</p>}
      {stoveUpgradeOf(furniture) && <p>Evolui até o nível 3</p>}
      <SetList sets={setLines(key, room)} />
    </>
  );
}
