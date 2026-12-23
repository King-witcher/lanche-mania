"use client";

import { SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { RoomPieces } from "@/modules/cafe/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { decorPoints, matchesRoom } from "./decor-points";
import { SurfaceArt } from "./item-art";
import { lineName } from "./line-name";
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
      line={lineName(surface.line)}
      detail={detailOf(surface, isOwned && !inUse, cafe)}
      matches={!inUse && matchesRoom(surface, cafe)}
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

function detailOf(surface: Surface, isSpare: boolean, room: RoomPieces): string {
  const parts: string[] = [];
  const points = decorPoints(surface, room);
  if (points) parts.push(points);
  if (isSpare) parts.push("Já comprado");
  return parts.join(" · ");
}
