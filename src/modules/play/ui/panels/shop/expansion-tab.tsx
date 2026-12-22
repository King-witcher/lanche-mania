"use client";

import { findExpansion } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";
import { canAfford } from "./afford";

type ExpansionTabProps = { snapshot: GameSnapshot; pending: boolean; onExpand: () => void };

export function ExpansionTab({ snapshot, pending, onExpand }: ExpansionTabProps) {
  const { cafe, progress, wallet } = snapshot;
  const next = findExpansion(cafe.tier + 1);

  return (
    <div className="flex flex-col gap-4">
      <p>
        Tamanho atual: <strong>{cafe.size}×{cafe.size}</strong>
      </p>
      {next ? (
        <div className="rounded-xl bg-[#f1e2cc]/60 p-4">
          <p className="text-lg font-bold">
            Ampliar para {next.size}×{next.size}
          </p>
          <p className="mt-1 text-sm">
            <PriceTag {...next.price} /> · nível {next.unlockLevel}
          </p>
          {progress.level < next.unlockLevel && (
            <p className="mt-2 text-sm text-[#8a2a1f]">Chegue ao nível {next.unlockLevel} para ampliar.</p>
          )}
          <button
            type="button"
            onClick={onExpand}
            disabled={pending || progress.level < next.unlockLevel || !canAfford(wallet, next.price)}
            className={cx(ui.button, ui.primary, "mt-3 w-full py-2")}
          >
            Ampliar a lanchonete
          </button>
          <p className="mt-2 text-xs text-[#4a2e1b]/70">Os móveis continuam onde estão.</p>
        </div>
      ) : (
        <p className="rounded-xl bg-[#bfe8d6]/60 p-4 font-semibold text-[#1f4d3d]">
          Sua lanchonete já está no tamanho máximo.
        </p>
      )}
    </div>
  );
}
