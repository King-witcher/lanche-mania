"use client";

import { findExpansion } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { PriceTags } from "../../kit/currency";
import { canAfford, missingText } from "../../kit/afford";
import { BuyButton } from "../../kit/buy-button";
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
  const affordable = next !== undefined && canAfford(wallet, ...next.prices);

  return (
    <div className="gm-board-card flex flex-col items-center p-4 text-center">
      <span aria-hidden className="gm-icon gm-icon-expansion size-28" />
      {next ? (
        <>
          <p className="gm-title mt-3 text-xl tabular-nums">
            {cafe.size}×{cafe.size} <span aria-hidden>→</span>
            <span className="sr-only">para</span> {next.size}×{next.size} {wanted && <MissionTag className="align-middle" />}
          </p>
          <div className="mt-3 flex min-h-10 w-full flex-col items-center justify-center gap-1">
            {progress.level < next.unlockLevel ? (
              <>
                {/* The price comes long before the level: whoever needs to save knows from the last expansion on. */}
                <PriceTags prices={next.prices} />
                <span className="gm-title text-sm text-[#4a2e1b]/80">Libera no nível {next.unlockLevel}</span>
              </>
            ) : (
              <>
                <BuyButton price={next.prices} affordable={affordable} disabled={pending} label="Ampliar" className="max-w-72" onBuy={onExpand}>
                  Ampliar
                </BuyButton>
                {!affordable && <span className="text-sm font-semibold text-[#8a2a24]">{missingText(wallet, next.prices)}</span>}
              </>
            )}
          </div>
        </>
      ) : (
        <p className="gm-title mt-3 text-[#1f7a55]">
          {cafe.size}×{cafe.size}: tamanho máximo
        </p>
      )}
    </div>
  );
}
