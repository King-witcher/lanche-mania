"use client";

import Image from "next/image";
import { servingsText } from "../../application/servings";
import type { SupplyInHand } from "../interaction/use-supply-in-hand";
import { SEASON_AMOUNTS, useSeasonAmount } from "../interaction/use-season-amount";
import { cx, ui } from "../theme";

type HandBarProps = { inHand: SupplyInHand; onDone: () => void };

/** Takes the place of the toolbar while the player holds something from the pantry: what it is, how much is left and how much goes in a click. */
export function HandBar({ inHand: { supply, quantity }, onDone }: HandBarProps) {
  const isSeasoning = supply.kind === "seasoning";
  return (
    <div role="status" className={cx(ui.panel, "pointer-events-auto flex items-center gap-1.5 px-1 py-1 sm:gap-2.5 sm:px-2")}>
      <Image src={supply.visual.sprite} alt="" width={48} height={48} unoptimized className="size-10 shrink-0 object-contain sm:size-12" />
      <div className="text-sm leading-tight">
        <p>
          <span className="gm-title block text-base">{supply.name}</span>
          {isSeasoning ? `Dá para ${servingsText(quantity)}` : `Toque em um fogão · você tem ${quantity}`}
        </p>
        {isSeasoning && <AmountPicker />}
      </div>
      <button type="button" onClick={onDone} title="Atalho: Esc" className={cx(ui.button, ui.wood, "px-2.5! sm:px-4!")}>
        Pronto
      </button>
    </div>
  );
}

/** How many servings each click seasons, to share a jar between counters. */
function AmountPicker() {
  const { amount: chosen, setAmount } = useSeasonAmount();
  return (
    <div role="group" aria-label="Porções temperadas por toque" className="mt-1 flex items-center gap-1">
      <span className="mr-0.5 whitespace-nowrap">Por toque</span>
      {SEASON_AMOUNTS.map((amount) => (
        <button
          key={amount}
          type="button"
          aria-pressed={amount === chosen}
          onClick={() => setAmount(amount)}
          className={cx(ui.button, amount === chosen ? ui.gold : ui.wood, "min-w-10 px-2! py-1.5! text-sm leading-tight")}
        >
          {amount ?? "Tudo"}
        </button>
      ))}
    </div>
  );
}
