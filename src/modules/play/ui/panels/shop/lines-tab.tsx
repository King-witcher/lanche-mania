"use client";

import { useState } from "react";
import { FURNITURE, STYLE_LINES, styleLine, SURFACES, type StyleLineKey } from "@/modules/catalog";
import { unlocksBetween } from "../../../application/level-unlocks";
import type { GameSnapshot } from "../../../application/snapshot";
import { FurnitureCard } from "./furniture-tab";
import { ShopGrid } from "./shop-card";
import { SurfaceCard } from "./surfaces-tab";

type LinesTabProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  /** Collection open at first; without it, the one this level just unlocked. */
  initialLine?: StyleLineKey;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
};

/** Every piece of a collection, together: from the furniture to the door. */
export function LinesTab({ snapshot, pending, initialLine, onBuyFurniture, onUseSurface }: LinesTabProps) {
  const [current, setCurrent] = useState<StyleLineKey>(() => initialLine ?? newLineAt(snapshot.progress.level) ?? STYLE_LINES[0].key);

  return (
    <>
      <div role="group" aria-label="Coleções" className="mb-2 flex flex-wrap gap-1">
        {STYLE_LINES.map(({ key, name }) => (
          <button key={key} type="button" aria-pressed={key === current} onClick={() => setCurrent(key)} className="gm-board-tab px-2.5 py-1">
            {name.replace("Coleção ", "")}
          </button>
        ))}
      </div>
      <p className="mb-3 text-sm text-[#fff6e3]/80">{styleLine(current).description}</p>
      <ShopGrid>
        {FURNITURE.filter((f) => f.line === current).map((furniture) => (
          <FurnitureCard key={furniture.key} snapshot={snapshot} furniture={furniture} onBuy={onBuyFurniture} />
        ))}
        {SURFACES.filter((s) => s.line === current).map((surface) => (
          <SurfaceCard key={surface.key} snapshot={snapshot} surface={surface} pending={pending} onUse={onUseSurface} />
        ))}
      </ShopGrid>
    </>
  );
}

/** The line this level unlocked; what a new player starts with is not news. */
export const newLineAt = (level: number): StyleLineKey | undefined =>
  level > 1 ? unlocksBetween(level - 1, level).lines[0]?.line.key : undefined;
