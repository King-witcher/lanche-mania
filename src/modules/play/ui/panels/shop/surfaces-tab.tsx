"use client";

import { useState } from "react";
import { ALL_SURFACES, colorsOf, eventCollectionOf, shopKeyOf, styleLine, SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import { ownsSurface, surfacePriceFor } from "@/modules/cafe/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { ColorSwatches } from "../../color-swatches";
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
  const ownedKeys = cafe.ownedSurfaceKeys.map(shopKeyOf);
  const pieces = ALL_SURFACES.filter((s) => s.kind === kind && (SURFACES.includes(s) || ownedKeys.includes(s.key)));
  const shelf = shopShelf(pieces, progress.level, ownedKeys);
  return (
    <ShopGrid>
      {shelf.map((surface) => (
        <SurfaceCard key={surface.key} surface={surface} {...card} />
      ))}
    </ShopGrid>
  );
}

type SurfaceCardProps = Omit<SurfacesTabProps, "kind"> & { surface: Surface };

export function SurfaceCard({ snapshot: { cafe, wallet, progress, serverNow }, surface: piece, pending, onUse }: SurfaceCardProps) {
  const applied = [cafe.floorKey, cafe.wallKey, cafe.doorKey];
  const colors = colorsOf(piece);
  const isMine = ({ key }: Surface) => ownsSurface(key, cafe.ownedSurfaceKeys);
  const [surface, setSurface] = useState(() => colors.find(({ key }) => applied.includes(key)) ?? colors.find(isMine) ?? piece);
  const isOwned = isMine(surface);
  const inUse = applied.includes(surface.key);
  const points = decorPoints(surface, cafe, serverNow, progress.level);
  const price = surfacePriceFor(surface, cafe.ownedSurfaceKeys, progress.level);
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
      colors={colors.length > 0 && <ColorSwatches pieces={colors} current={surface.key} label={surface.name} onChoose={setSurface} />}
      price={price}
      unlockLevel={surface.unlockLevel}
      playerLevel={progress.level}
      affordable={isOwned || canAfford(wallet, price)}
      actionLabel={isOwned ? "Aplicar" : "Comprar"}
      owned={isOwned}
      inUse={inUse}
      disabled={pending}
      onAction={() => onUse(surface.key)}
    />
  );
}
