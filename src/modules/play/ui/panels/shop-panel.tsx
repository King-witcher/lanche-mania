"use client";

import { useState } from "react";
import type { GameSnapshot } from "../../application/snapshot";
import { cx } from "../theme";
import { PanelShell } from "./panel-shell";
import { ExpansionTab } from "./shop/expansion-tab";
import { FurnitureTab } from "./shop/furniture-tab";
import { SurfacesTab } from "./shop/surfaces-tab";

type Tab = "furniture" | "surfaces" | "expansion";

const TABS: { key: Tab; label: string }[] = [
  { key: "furniture", label: "Móveis" },
  { key: "surfaces", label: "Pisos e paredes" },
  { key: "expansion", label: "Ampliação" },
];

type ShopPanelProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  onClose: () => void;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  onExpand: () => void;
};

export function ShopPanel({ snapshot, pending, onClose, onBuyFurniture, onUseSurface, onExpand }: ShopPanelProps) {
  const [tab, setTab] = useState<Tab>("furniture");
  return (
    <PanelShell title="Loja" onClose={onClose}>
      <div role="tablist" className="mb-4 flex gap-1 rounded-xl bg-[#f1e2cc]/70 p-1">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cx(
              "flex-1 rounded-lg px-2 py-1.5 text-sm font-semibold",
              tab === key ? "bg-white text-[#c8603a] shadow" : "text-[#4a2e1b]/80 hover:bg-white/50",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "furniture" && <FurnitureTab snapshot={snapshot} onBuy={onBuyFurniture} />}
      {tab === "surfaces" && <SurfacesTab snapshot={snapshot} pending={pending} onUse={onUseSurface} />}
      {tab === "expansion" && <ExpansionTab snapshot={snapshot} pending={pending} onExpand={onExpand} />}
    </PanelShell>
  );
}
