"use client";

import type { RoomPieces } from "@/modules/cafe/client";
import { FURNITURE, stoveUpgradeOf, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { decorPoints } from "./decor-points";
import { FurnitureArt } from "./item-art";
import { lineName } from "./line-name";
import { setLines } from "./set-lines";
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

export function FurnitureCard({ snapshot, furniture, wanted, onBuy }: FurnitureCardProps) {
  return (
    <ShopCard
      name={furniture.name}
      line={lineName(furniture.line)}
      detail={furnitureDetail(furniture, snapshot.cafe)}
      sets={setLines(furniture.key, snapshot.cafe)}
      art={<FurnitureArt furniture={furniture} />}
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

/** The size only matters when it is not the usual single tile. */
export function furnitureDetail(furniture: Furniture, room: RoomPieces): string {
  const { kind, size } = furniture;
  const parts: string[] = [];
  if (size.width * size.depth > 1) parts.push(kind === "wall_decor" ? `Ocupa ${size.width} casas` : `Ocupa ${size.width}×${size.depth}`);
  const points = decorPoints(furniture, room);
  if (points) parts.push(points);
  if (stoveUpgradeOf(furniture)) parts.push("Evolui até o nível 3");
  return parts.join(" · ");
}
