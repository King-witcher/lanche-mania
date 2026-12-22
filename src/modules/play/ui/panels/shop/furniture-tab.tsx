"use client";

import Image from "next/image";
import { FURNITURE, type Furniture, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { toCssColor } from "../../scene/colors";
import { canAfford } from "./afford";
import { ShopCard, ShopGrid } from "./shop-card";

type FurnitureTabProps = { snapshot: GameSnapshot; kind: FurnitureKind; onBuy: (furnitureKey: string) => void };

export function FurnitureTab({ snapshot, kind, onBuy }: FurnitureTabProps) {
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
          onAction={() => onBuy(furniture.key)}
        />
      ))}
    </ShopGrid>
  );
}

function FurnitureArt({ furniture }: { furniture: Furniture }) {
  const sprite = furniture.visual.sprite?.front;
  if (sprite) return <Image src={sprite} alt="" width={96} height={96} unoptimized className="size-24 object-contain" />;
  return <span className="size-20 rounded-xl border-2 border-[#3b2414]" style={{ backgroundColor: toCssColor(furniture.visual.color) }} />;
}

/** The size only matters when it is not the usual single tile. */
function detailOf({ size, decorScore }: Furniture): string {
  const parts: string[] = [];
  if (size.width * size.depth > 1) parts.push(`Ocupa ${size.width}×${size.depth}`);
  if (decorScore > 0) parts.push(`+${decorScore} decoração`);
  return parts.join(" · ");
}
