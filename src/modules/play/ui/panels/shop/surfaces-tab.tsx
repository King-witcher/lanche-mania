"use client";

import { SURFACES, type PaintSurface, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { toCssColor } from "../../scene/colors";
import { canAfford } from "./afford";
import { DoorArt } from "./door-art";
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
            art={surface.kind === "door" ? <DoorArt door={surface} /> : <PaintArt surface={surface} />}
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

/** Floors as a checkered isometric tile, walls as vertical panels: how each one reads in the scene. */
function PaintArt({ surface }: { surface: PaintSurface }) {
  const a = toCssColor(surface.visual.color);
  const b = toCssColor(surface.visual.accent);
  if (surface.kind === "floor") {
    return (
      <span className="grid h-24 w-28 place-items-center">
        <span
          className="size-18 border-[3px] border-[#3b2414]"
          style={{ background: `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%) 0 0 / 50% 50%`, transform: "scaleY(0.5) rotate(45deg)" }}
        />
      </span>
    );
  }
  return (
    <span
      className="h-18 w-24 rounded-md border-[3px] border-[#3b2414]"
      style={{ background: `repeating-linear-gradient(90deg, ${a} 0 20px, ${b} 20px 23px)` }}
    />
  );
}
