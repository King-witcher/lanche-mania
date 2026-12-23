"use client";

import { useState } from "react";
import type { RoomPieces } from "@/modules/cafe/client";
import { colorsOf, FURNITURE, eventCollectionOf, stoveUpgradeOf, styleLine, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { ColorSwatches } from "../../color-swatches";
import { canAfford } from "./afford";
import { decorPoints, decorText } from "./decor-points";
import { FurnitureArt } from "./item-art";
import { setLines } from "./set-lines";
import { SetList } from "./set-list";
import { shopShelf } from "./shelf";
import { ShopCard, ShopGrid } from "./shop-card";
import { StoveBenefit } from "./stove-benefit";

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
  return (
    <ShopCard
      name={furniture.name}
      points={decorPoints(furniture, snapshot.cafe, snapshot.serverNow)}
      benefit={<StoveBenefit furniture={furniture} />}
      details={<FurnitureDetails furniture={furniture} room={snapshot.cafe} nowMs={snapshot.serverNow} />}
      art={<FurnitureArt furniture={furniture} />}
      colors={colors.length > 0 && <ColorSwatches pieces={colors} current={furniture.key} label={furniture.name} onChoose={setFurniture} />}
      price={furniture.price}
      unlockLevel={furniture.unlockLevel}
      playerLevel={snapshot.progress.level}
      affordable={canAfford(snapshot.wallet, furniture.price)}
      actionLabel="Comprar"
      wanted={wanted}
      onAction={() => onBuy(furniture.key)}
    />
  );
}

/** What the card leaves out. The size only matters when it is not the usual single tile. */
export function FurnitureDetails({ furniture, room, nowMs }: { furniture: Furniture; room: RoomPieces; nowMs: number }) {
  const { key, kind, size, line } = furniture;
  const event = eventCollectionOf(key);
  const isBig = size.width * size.depth > 1;
  return (
    <>
      {line && <p>{styleLine(line).name}</p>}
      {event && <p>{event.name}</p>}
      <p>{decorText(decorPoints(furniture, room, nowMs))}</p>
      {isBig && <p>{kind === "wall_decor" ? `Ocupa ${size.width} casas` : `Ocupa ${size.width}×${size.depth}`}</p>}
      {stoveUpgradeOf(furniture) && <p>Evolui até o nível 3</p>}
      {furniture.color && <p>Dá para mudar a cor depois, de graça, em “Editar móvel”</p>}
      <SetList sets={setLines(key, room)} />
    </>
  );
}
