"use client";

import { useEffect, useId, useRef } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { BuyButton } from "../kit/buy-button";
import { DecorChange } from "../panels/shop/decor-value";
import { cx, ui } from "../theme";
import { dealOf, type TryOn } from "./try-on";

type TryOnBarProps = {
  tryOn: TryOn;
  snapshot: GameSnapshot;
  pending: boolean;
  onTake: () => void;
  onBack: () => void;
};

/** What the room is showing before it is bought, and the two ways out of there. */
export function TryOnBar({ tryOn, snapshot, pending, onTake, onBack }: TryOnBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const textId = useId();
  // On the bar and not on a button: a key pressed too soon must not buy anything.
  useEffect(() => bar.current?.focus(), []);

  const deal = dealOf(tryOn, snapshot);
  if (!deal) return null;
  const { name, verb, price, decor, label, problem } = deal;
  const quantity = tryOn.kind === "swap" ? tryOn.swap.quantity : 1;

  return (
    <div
      ref={bar}
      role="group"
      aria-labelledby={textId}
      tabIndex={-1}
      className={cx(ui.panel, "pointer-events-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-3 py-2 outline-none")}
    >
      <p id={textId} className="pr-3 text-sm leading-tight">
        <span className="gm-title block text-base">
          Provando: {name}
          {quantity > 1 && ` ×${quantity}`} <DecorChange points={decor} />
        </span>
        {problem ? <span className="font-bold text-[#c2403c]">{problem}</span> : "Nada foi comprado ainda."}
      </p>
      <button type="button" onClick={onBack} title="Atalho: Esc" className={cx(ui.button, ui.wood)}>
        Voltar
      </button>
      <BuyButton price={price} affordable={!problem} disabled={pending} label={label} className="w-auto!" onBuy={onTake}>
        {verb}
      </BuyButton>
    </div>
  );
}
