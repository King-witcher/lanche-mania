"use client";

import { SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { SurfaceArt } from "./item-art";
import { ShopCard, ShopGrid } from "./shop-card";

type SurfacesTabProps = {
  snapshot: GameSnapshot;
  kind: SurfaceKind;
  pending: boolean;
  onUse: (surfaceKey: string) => void;
};

export function SurfacesTab({ snapshot, kind, pending, onUse }: SurfacesTabProps) {
  const { cafe, wallet, progress } = snapshot;
  const inUse = new Set([cafe.floorKey, cafe.wallKey, cafe.doorKey]);
  const owned = new Set(cafe.ownedSurfaceKeys);

  return (
    <ShopGrid>
      {SURFACES.filter((s) => s.kind === kind).map((surface) => {
        const isOwned = owned.has(surface.key);
        return (
          <ShopCard
            key={surface.key}
            name={surface.name}
            detail={detailOf(surface, isOwned && !inUse.has(surface.key))}
            art={<SurfaceArt surface={surface} />}
            price={surface.price}
            unlockLevel={surface.unlockLevel}
            playerLevel={progress.level}
            affordable={isOwned || canAfford(wallet, surface.price)}
            actionLabel={isOwned ? "Aplicar" : "Comprar"}
            owned={isOwned}
            inUse={inUse.has(surface.key)}
            disabled={pending}
            onAction={() => onUse(surface.key)}
          />
        );
      })}
    </ShopGrid>
  );
}

function detailOf(surface: Surface, isSpare: boolean): string {
  const parts: string[] = [];
  if (surface.kind === "door" && surface.decorScore > 0) parts.push(`+${surface.decorScore} decoração`);
  if (isSpare) parts.push("Já comprado");
  return parts.join(" · ");
}
