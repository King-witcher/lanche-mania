"use client";

import { BEST_LOYALTY_CARD, loyaltyReward, STAMPS_PER_CARD } from "@/modules/catalog";
import type { LoyaltyView } from "../application/views";
import { currentCard } from "../domain/loyalty";
import { MissionReward } from "./mission-reward";

export type LoyaltyCardProps = {
  loyalty: LoyaltyView;
  level: number;
  /** A stamp is in flight: disables the button. */
  stamping: boolean;
  onStamp: () => void;
};

/** One stamp a day. Each finished card makes the next one pay more. */
export function LoyaltyCard({ loyalty, level, stamping, onStamp }: LoyaltyCardProps) {
  const { card, filled } = currentCard(loyalty);
  const places = Array.from({ length: STAMPS_PER_CARD }, (_, i) => i + 1);
  const finished = filled === STAMPS_PER_CARD;
  const next = finished ? { card: card + 1, stamp: 1 } : { card, stamp: filled + 1 };

  return (
    <section aria-label="Cartão fidelidade" className="gm-slot p-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="gm-title leading-tight">{card}º cartão</p>
        <span className="gm-title text-sm tabular-nums">
          {filled}/{STAMPS_PER_CARD}
        </span>
      </div>
      <ol className="mt-2 grid grid-cols-7 gap-1 sm:gap-1.5">
        {places.map((stamp) => (
          <StampPlace key={stamp} stamp={stamp} stamped={stamp <= filled} today={loyalty.canStamp && stamp === filled + 1} />
        ))}
      </ol>
      <div className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="flex flex-wrap items-center gap-x-2 text-sm">
          {loyalty.canStamp ? "Hoje:" : "Próximo:"}
          <MissionReward reward={{ ...loyaltyReward({ ...next, level }), xp: 0 }} />
        </span>
        {loyalty.canStamp && (
          <button type="button" onClick={onStamp} disabled={stamping} className="gm-btn gm-btn-gold">
            Carimbar
          </button>
        )}
      </div>
      <p className="mt-2 text-sm leading-snug text-[#4a2e1b]/75">{cardNote(card, finished, level)}</p>
    </section>
  );
}

function StampPlace({ stamp, stamped, today }: { stamp: number; stamped: boolean; today: boolean }) {
  const last = stamp === STAMPS_PER_CARD;
  return (
    <li
      aria-label={`Carimbo ${stamp}${stamped ? ": feito" : today ? ": hoje" : ""}`}
      className={`grid aspect-square place-items-center rounded-xl border-2 ${
        stamped ? "border-[#c99a62] bg-[#fff6d8]" : today ? "border-[#e0a21b] bg-[#fff6d8]" : "border-dashed border-[#c99a62]"
      }`}
    >
      {stamped ? (
        <span aria-hidden className="gm-icon gm-icon-coin size-4/5" />
      ) : last ? (
        <span aria-hidden className="gm-icon gm-icon-diamond size-3/5 opacity-60" />
      ) : (
        <span aria-hidden className="gm-title text-lg text-[#4a2e1b]/60">
          {stamp}
        </span>
      )}
    </li>
  );
}

function cardNote(card: number, finished: boolean, level: number): string {
  const waits = "Faltou um dia? O cartão espera por você.";
  if (card >= BEST_LOYALTY_CARD) return `Este é o cartão com os maiores prêmios. ${waits}`;
  if (finished) return `Cartão completo! O ${card + 1}º cartão paga mais.`;
  const { coins, premium } = loyaltyReward({ card, stamp: STAMPS_PER_CARD, level });
  return `O último carimbo vale ${coins.toLocaleString("pt-BR")} moedas e ${premium} Diamantes, e o próximo cartão paga mais. ${waits}`;
}
