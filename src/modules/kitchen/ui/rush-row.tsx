"use client";

import { useEffect, useRef, useState } from "react";
import { HOUR } from "@/shared/kernel";
import type { StoveView } from "../application/views";
import type { RushAmount } from "../domain/stove-status";
import { msUntilReady, rushCostAt } from "./stove-timing";

const SETTLE_MS = 1000;

type RushRowProps = {
  stove: StoveView;
  nowMs: number;
  /** Player's Diamantes balance. */
  premium: number;
  pending?: boolean;
  onRush: (amount: RushAmount) => void;
};

/**
 * Diamonds on a dish: one takes a whole hour off, as many times as the player
 * wants, or all at once. In the last hour the two would be the same.
 */
export function RushRow({ stove, nowMs, premium, pending, onRush }: RushRowProps) {
  const cost = rushCostAt(stove, nowMs) ?? 1;
  const hasHour = (msUntilReady(stove, nowMs) ?? 0) > HOUR;
  const settling = useSettling(hasHour);
  return (
    <div className="flex gap-1.5">
      {hasHour && (
        <RushButton label="−1 h" spoken="Tirar 1 hora" cost={1} disabled={pending || premium < 1} onClick={() => onRush("hour")} />
      )}
      <RushButton
        label="Pronto agora"
        spoken="Pronto agora"
        cost={cost}
        disabled={pending || settling || premium < cost}
        onClick={() => onRush("all")}
      />
    </div>
  );
}

/**
 * "Pronto agora" grows over the spot of "−1 h" when the last whole hour goes.
 * It waits a moment, so that quick taps on "−1 h" do not spend one Diamond more.
 */
function useSettling(hasHour: boolean): boolean {
  const hadHour = useRef(hasHour);
  const [settling, setSettling] = useState(false);
  useEffect(() => {
    const hourJustGone = hadHour.current && !hasHour;
    hadHour.current = hasHour;
    if (!hourJustGone) return;
    setSettling(true);
    const timer = setTimeout(() => setSettling(false), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [hasHour]);
  return settling;
}

type RushButtonProps = { label: string; spoken: string; cost: number; disabled: boolean; onClick: () => void };

function RushButton({ label, spoken, cost, disabled, onClick }: RushButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${spoken}, por ${cost} ${cost === 1 ? "Diamante" : "Diamantes"}`}
      className="gm-btn gm-btn-gold flex-1 flex-col gap-0.5! px-1! py-1.5! text-base leading-tight"
    >
      <span className="whitespace-nowrap">{label}</span>
      <span className="flex items-center gap-1 text-sm tabular-nums">
        <span aria-hidden className="gm-icon gm-icon-diamond size-5" />
        {cost}
      </span>
    </button>
  );
}
