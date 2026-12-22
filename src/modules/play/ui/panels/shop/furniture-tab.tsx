"use client";

import { FURNITURE, type FurnitureKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { toCssColor } from "../../scene/colors";
import { canAfford } from "./afford";
import { ShopRow } from "./shop-row";

const KIND_TITLES: Record<FurnitureKind, string> = {
  stove: "Fogões",
  counter: "Balcões",
  table: "Mesas",
  chair: "Cadeiras",
  decor: "Decoração",
};

export function FurnitureTab({ snapshot, onBuy }: { snapshot: GameSnapshot; onBuy: (furnitureKey: string) => void }) {
  const level = snapshot.progress.level;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#4a2e1b]/70">Escolha um móvel e posicione na lanchonete. R gira, Esc cancela.</p>
      {(Object.keys(KIND_TITLES) as FurnitureKind[]).map((kind) => (
        <section key={kind}>
          <h3 className="text-xs font-bold tracking-wide text-[#8a5a33] uppercase">{KIND_TITLES[kind]}</h3>
          <ul className="divide-y divide-[#8a5a33]/10">
            {FURNITURE.filter((f) => f.kind === kind).map((furniture) => (
              <ShopRow
                key={furniture.key}
                name={furniture.name}
                detail={detailOf(furniture.size, furniture.decorScore)}
                swatch={<span className="size-9 shrink-0 rounded-lg ring-1 ring-black/10" style={{ backgroundColor: toCssColor(furniture.visual.color) }} />}
                price={furniture.price}
                unlockLevel={furniture.unlockLevel}
                playerLevel={level}
                affordable={canAfford(snapshot.wallet, furniture.price)}
                actionLabel="Comprar"
                onAction={() => onBuy(furniture.key)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function detailOf(size: { width: number; depth: number }, decorScore: number): string {
  const parts = [`${size.width}×${size.depth}`];
  if (decorScore > 0) parts.push(`+${decorScore} decoração`);
  return parts.join(" · ");
}
