"use client";

import { ALL_SURFACES, eventCollectionOf, styleLine, SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { canAfford } from "./afford";
import { decorPoints, decorText } from "./decor-points";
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
  // The one of an event is only sold in its own section, but whoever has it changes back to it here.
  const pieces = ALL_SURFACES.filter((s) => s.kind === kind && (SURFACES.includes(s) || cafe.ownedSurfaceKeys.includes(s.key)));
  const shelf = shopShelf(pieces, progress.level, cafe.ownedSurfaceKeys);
  return (
    <ShopGrid>
      {shelf.map((surface) => (
        <SurfaceCard key={surface.key} surface={surface} {...card} />
      ))}
    </ShopGrid>
  );
}

type SurfaceCardProps = Omit<SurfacesTabProps, "kind"> & { surface: Surface };

export function SurfaceCard({ snapshot: { cafe, wallet, progress, serverNow }, surface, pending, onUse }: SurfaceCardProps) {
  const isOwned = cafe.ownedSurfaceKeys.includes(surface.key);
  const inUse = [cafe.floorKey, cafe.wallKey, cafe.doorKey].includes(surface.key);
  const points = decorPoints(surface, cafe, serverNow);
  const event = eventCollectionOf(surface.key);
  return (
    <ShopCard
      name={surface.name}
      points={points}
      details={
        <>
          {surface.line && <p>{styleLine(surface.line).name}</p>}
          {event && <p>{event.name}</p>}
          <p>{decorText(points)}</p>
        </>
      }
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
