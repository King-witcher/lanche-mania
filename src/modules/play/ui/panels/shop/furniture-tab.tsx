"use client";

import { FURNITURE, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { FurnitureArt } from "./item-art";
import { ShopCard, ShopGrid } from "./shop-card";

type FurnitureTabProps = {
  snapshot: GameSnapshot;
  kind: FurnitureKind;
  /** The current mission asks for this kind of furniture. */
  wanted: boolean;
  onBuy: (furnitureKey: string) => void;
};

export function FurnitureTab({ snapshot, kind, wanted, onBuy }: FurnitureTabProps) {
  return (
    <ShopGrid>
      {FURNITURE.filter((f) => f.kind === kind).map((furniture) => (
        <ShopCard
          key={furniture.key}
          name={furniture.name}
          detail={detailOf(furniture)}
          art={<FurnitureArt furniture={furniture} />}
          price={furniture.price}
          unlockLevel={furniture.unlockLevel}
          playerLevel={snapshot.progress.level}
          affordable={canAfford(snapshot.wallet, furniture.price)}
          actionLabel="Comprar"
          wanted={wanted}
          onAction={() => onBuy(furniture.key)}
        />
      ))}
    </ShopGrid>
  );
}

/** The size only matters when it is not the usual single tile. */
function detailOf({ size, decorScore }: Furniture): string {
  const parts: string[] = [];
  if (size.width * size.depth > 1) parts.push(`Ocupa ${size.width}×${size.depth}`);
  if (decorScore > 0) parts.push(`+${decorScore} decoração`);
  return parts.join(" · ");
}
