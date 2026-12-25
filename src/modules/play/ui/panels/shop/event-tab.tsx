"use client";

import { EVENT_POINTS } from "@/modules/cafe/client";
import { EVENT_BASE_LEVEL, type EventCollection } from "@/modules/catalog";
import { timeLeft } from "@/modules/progression/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { FurnitureCard } from "./furniture-tab";
import { lastDayOf } from "./event-dates";
import { ShopGrid } from "./shop-card";
import { SurfaceCard } from "./surfaces-tab";

type EventTabProps = {
  snapshot: GameSnapshot;
  event: EventCollection;
  nowMs: number;
  pending: boolean;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  /** Shows a floor, a wall or a door in the room before buying it. */
  onTryOn?: (surfaceKey: string) => void;
};

/** The collection of an event: every piece, in the order of the levels, and until when it is on sale. */
export function EventTab({ snapshot, event, nowMs, pending, onBuyFurniture, onUseSurface, onTryOn }: EventTabProps) {
  return (
    <>
      <div className="mb-3 flex items-center gap-2.5 rounded-xl border-2 border-[#d99a26] bg-[#fff1c4] px-3 py-2">
        <span aria-hidden className="gm-icon gm-icon-clock size-8 shrink-0" />
        <p className="text-sm leading-snug">
          <strong className="gm-title block text-base">
            Por tempo limitado: até {lastDayOf(event)} · {timeLeft(Date.parse(event.endsAt) - nowMs)}
          </strong>
          Até lá, cada peça diferente soma {EVENT_POINTS} de decoração, além do limite da sala. Depois, elas continuam suas e contam
          como as outras. Do nível {EVENT_BASE_LEVEL} em diante, o preço em moedas cresce com você.
        </p>
      </div>
      <ShopGrid>
        {event.furniture.map((furniture) => (
          <FurnitureCard key={furniture.key} snapshot={snapshot} furniture={furniture} onBuy={onBuyFurniture} />
        ))}
        {event.surfaces.map((surface) => (
          <SurfaceCard key={surface.key} snapshot={snapshot} surface={surface} pending={pending} onUse={onUseSurface} onTryOn={onTryOn} />
        ))}
      </ShopGrid>
    </>
  );
}
