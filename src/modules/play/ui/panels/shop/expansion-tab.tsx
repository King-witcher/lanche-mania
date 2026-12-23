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
  const affordable = next !== undefined && canAfford(wallet, next.price);

  return (
    <div className="gm-board-card flex flex-col items-center p-4 text-center">
      <span aria-hidden className="gm-icon gm-icon-expansion size-28" />
      {next ? (
        <>
          <p className="gm-title mt-3 text-xl tabular-nums">
            {cafe.size}×{cafe.size} <span aria-hidden>→</span>
            <span className="sr-only">para</span> {next.size}×{next.size} {wanted && <MissionTag className="align-middle" />}
          </p>
          <div className="mt-3 flex h-10 w-full items-center justify-center">
            {progress.level < next.unlockLevel ? (
              <span className="gm-title text-sm text-[#fff6e3]/80">Libera no nível {next.unlockLevel}</span>
            ) : (
              <button
                type="button"
                onClick={onExpand}
                disabled={pending || !affordable}
                title={affordable ? undefined : "Saldo insuficiente"}
                className={cx(ui.button, ui.gold, "w-full max-w-56")}
              >
                Ampliar <PriceTag {...next.price} />
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="gm-title mt-3 text-[#a9dfc6]">
          {cafe.size}×{cafe.size}: tamanho máximo
        </p>
      )}
    </div>
  );
}
