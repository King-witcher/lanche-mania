"use client";

import { useState } from "react";
import type { RoomPieces } from "@/modules/cafe/client";
import { colorsOf, FURNITURE, eventCollectionOf, priceAt, stoveUpgradeOf, styleLine, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { ColorSwatches } from "../../color-swatches";
import { canAfford } from "./afford";
import { decorPoints, decorText } from "./decor-points";
import { FurnitureArt } from "./item-art";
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
  return (
    <ShopGrid>
      {shelf.map((furniture) => (
        <FurnitureCard key={furniture.key} snapshot={snapshot} furniture={furniture} wanted={wanted} onBuy={onBuy} />
      ))}
    </ShopGrid>
  );
}

type FurnitureCardProps = Pick<FurnitureTabProps, "snapshot" | "onBuy"> & { furniture: Furniture; wanted?: boolean };

export function FurnitureCard({ snapshot, furniture: piece, wanted, onBuy }: FurnitureCardProps) {
  const [furniture, setFurniture] = useState(piece);
  const colors = colorsOf(piece);
  const { level } = snapshot.progress;
  const price = priceAt(furniture, level);
  return (
    <ShopCard
      name={furniture.name}
      points={decorPoints(furniture, snapshot.cafe, snapshot.serverNow, level)}
      benefit={<PieceBenefit furniture={furniture} className="mb-2 justify-center" />}
      details={<FurnitureDetails furniture={furniture} room={snapshot.cafe} nowMs={snapshot.serverNow} ownerLevel={level} />}
      art={<FurnitureArt furniture={furniture} />}
      colors={colors.length > 0 && <ColorSwatches pieces={colors} current={furniture.key} label={furniture.name} onChoose={setFurniture} />}
      price={price}
      unlockLevel={furniture.unlockLevel}
      playerLevel={level}
      affordable={canAfford(snapshot.wallet, price)}
      actionLabel="Comprar"
      wanted={wanted}
      onAction={() => onBuy(furniture.key)}
    />
  );
}

type FurnitureDetailsProps = { furniture: Furniture; room: RoomPieces; nowMs: number; ownerLevel: number };

/** What the card leaves out. The size only matters when it is not the usual single tile. */
export function FurnitureDetails({ furniture, room, nowMs, ownerLevel }: FurnitureDetailsProps) {
  const { key, kind, size, line } = furniture;
  const event = eventCollectionOf(key);
  const isBig = size.width * size.depth > 1;
  return (
    <>
      {line && <p>{styleLine(line).name}</p>}
      {event && <p>{event.name}</p>}
      <p>{decorText(decorPoints(furniture, room, nowMs, ownerLevel))}</p>
      {isBig && <p>{kind === "wall_decor" ? `Ocupa ${size.width} casas` : `Ocupa ${size.width}×${size.depth}`}</p>}
      {stoveUpgradeOf(furniture) && <p>Evolui até o nível 3</p>}
      {furniture.color && <p>Dá para mudar a cor depois, de graça, em “Editar móvel”</p>}
      <SetList sets={setLines(key, room)} />
    </>
  );
}
