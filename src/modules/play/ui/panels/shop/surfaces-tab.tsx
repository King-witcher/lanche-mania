"use client";

import { SURFACES, type Surface, type SurfaceKind } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { toCssColor } from "../../scene/colors";
import { canAfford } from "./afford";
import { ShopRow } from "./shop-row";

const SECTIONS: { kind: SurfaceKind; title: string }[] = [
  { kind: "floor", title: "Pisos" },
  { kind: "wall", title: "Paredes" },
];

type SurfacesTabProps = { snapshot: GameSnapshot; pending: boolean; onUse: (surfaceKey: string) => void };

export function SurfacesTab({ snapshot, pending, onUse }: SurfacesTabProps) {
  const { cafe, wallet, progress } = snapshot;
  const inUse = new Set([cafe.floorKey, cafe.wallKey]);
  const owned = new Set(cafe.ownedSurfaceKeys);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#4a2e1b]/70">Compre uma vez e troque quando quiser. Pisos e paredes não têm reembolso.</p>
      {SECTIONS.map(({ kind, title }) => (
        <section key={kind}>
          <h3 className="text-xs font-bold tracking-wide text-[#8a5a33] uppercase">{title}</h3>
          <ul className="divide-y divide-[#8a5a33]/10">
            {SURFACES.filter((s) => s.kind === kind).map((surface) => {
              const isOwned = owned.has(surface.key);
              return (
                <ShopRow
                  key={surface.key}
                  name={surface.name}
                  detail={isOwned ? "Já é sua" : undefined}
                  swatch={<SurfaceSwatch surface={surface} />}
                  price={surface.price}
                  unlockLevel={surface.unlockLevel}
                  playerLevel={progress.level}
                  affordable={isOwned || canAfford(wallet, surface.price)}
                  actionLabel={isOwned ? "Aplicar" : "Comprar"}
                  status={inUse.has(surface.key) ? "Em uso" : undefined}
                  disabled={pending}
                  onAction={() => onUse(surface.key)}
                />
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function SurfaceSwatch({ surface }: { surface: Surface }) {
  const a = toCssColor(surface.visual.color);
  const b = toCssColor(surface.visual.accent);
  return (
    <span
      className="size-9 shrink-0 rounded-lg ring-1 ring-black/10"
      style={{ background: `repeating-linear-gradient(45deg, ${a} 0 8px, ${b} 8px 16px)` }}
    />
  );
}
