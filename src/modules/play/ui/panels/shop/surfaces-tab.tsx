"use client";

import { styleLine, SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { SurfaceArt } from "./item-art";
import { shopShelf } from "./shelf";
import { ShopCard, ShopGrid } from "./shop-card";

type SurfacesTabProps = {
  snapshot: GameSnapshot;
  kind: SurfaceKind;
  pending: boolean;
  onUse: (surfaceKey: string) => void;
};

export function SurfacesTab({ kind, ...card }: SurfacesTabProps) {
  const { progress, cafe } = card.snapshot;
  const shelf = shopShelf(SURFACES.filter((s) => s.kind === kind), progress.level, cafe.ownedSurfaceKeys);
  return (
    <ShopGrid>
      {shelf.map((surface) => (
        <SurfaceCard key={surface.key} surface={surface} {...card} />
      ))}
    </ShopGrid>
  );
}

type SurfaceCardProps = Omit<SurfacesTabProps, "kind"> & { surface: Surface };

export function SurfaceCard({ snapshot: { cafe, wallet, progress }, surface, pending, onUse }: SurfaceCardProps) {
  const isOwned = cafe.ownedSurfaceKeys.includes(surface.key);
  const inUse = [cafe.floorKey, cafe.wallKey, cafe.doorKey].includes(surface.key);
  return (
    <ShopCard
      name={surface.name}
      line={styleLine(surface.line).name}
      detail={detailOf(surface, isOwned && !inUse)}
      art={<SurfaceArt surface={surface} />}
      price={surface.price}
      unlockLevel={surface.unlockLevel}
      playerLevel={progress.level}
      affordable={isOwned || canAfford(wallet, surface.price)}
      actionLabel={isOwned ? "Aplicar" : "Comprar"}
      owned={isOwned}
      inUse={inUse}
      disabled={pending}
      onAction={() => onUse(surface.key)}
    />
  );
}

function detailOf(surface: Surface, isSpare: boolean): string {
  const parts: string[] = [];
  if (surface.kind === "door" && surface.decorScore > 0) parts.push(`+${surface.decorScore} decoração`);
  if (isSpare) parts.push("Já comprado");
  return parts.join(" · ");
}
