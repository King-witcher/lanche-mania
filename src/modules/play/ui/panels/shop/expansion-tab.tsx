"use client";

import { findExpansion } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";
import { canAfford } from "./afford";
import { MissionTag } from "./shop-card";

type ExpansionTabProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  /** The current mission asks for it. */
  wanted: boolean;
  onExpand: () => void;
};

export function ExpansionTab({ snapshot, pending, wanted, onExpand }: ExpansionTabProps) {
  const { cafe, progress, wallet } = snapshot;
  const next = findExpansion(cafe.tier + 1);

  return (
    <div className="flex flex-col gap-4">
      <p>
        Tamanho atual: <strong>{cafe.size}×{cafe.size}</strong>
      </p>
      {next ? (
        <div className="gm-board-card p-4">
          <p className="gm-title text-xl">
            Ampliar para {next.size}×{next.size} {wanted && <MissionTag className="align-middle" />}
          </p>
          <p className="mt-1 text-sm">
            <PriceTag {...next.price} /> · nível {next.unlockLevel}
          </p>
          {progress.level < next.unlockLevel && (
            <p className="mt-2 text-sm text-[#ffb3a3]">Chegue ao nível {next.unlockLevel} para ampliar.</p>
          )}
          <button
            type="button"
            onClick={onExpand}
            disabled={pending || progress.level < next.unlockLevel || !canAfford(wallet, next.price)}
            className={cx(ui.button, ui.gold, "mt-3 w-full py-2")}
          >
            Ampliar a lanchonete
          </button>
          <p className="mt-2 text-xs text-[#fff6e3]/75">Os móveis continuam onde estão.</p>
        </div>
      ) : (
        <p className="rounded-xl bg-[#c4ecd8] p-4 font-semibold text-[#1f4d3d]">
          Sua lanchonete já está no tamanho máximo.
        </p>
      )}
    </div>
  );
}
