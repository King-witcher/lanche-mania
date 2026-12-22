"use client";

import { FURNITURE, styleLine, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { FurnitureArt } from "./item-art";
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
      line={styleLine(furniture.line).name}
      detail={furnitureDetail(furniture)}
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
export function furnitureDetail({ kind, size, decorScore }: Furniture): string {
  const parts: string[] = [];
  if (size.width * size.depth > 1) parts.push(kind === "wall_decor" ? `Ocupa ${size.width} casas` : `Ocupa ${size.width}×${size.depth}`);
  if (decorScore > 0) parts.push(`+${decorScore} decoração`);
  return parts.join(" · ");
}
