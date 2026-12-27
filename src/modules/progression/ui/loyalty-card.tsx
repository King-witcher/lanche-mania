"use client";

import { type LevelReward, loyaltyReward, STAMPS_PER_CARD } from "@/modules/catalog";
import type { LoyaltyView } from "../application/views";
import { currentCard } from "../domain/loyalty";
import { Foil, ScratchedFoil, ScratchFoil } from "./scratch-foil";

export type LoyaltyCardProps = {
  loyalty: LoyaltyView;
  level: number;
  /** Not now: another click is on its way to the server, or the card has just opened. */
  disabled: boolean;
  /** Answers whether the prize was paid. */
  onStamp: () => Promise<boolean>;
};

/** The scratch card: one place a day, each worth more. The last one, bigger, takes the whole side of the card. */
export function LoyaltyCard({ loyalty, level, disabled, onStamp }: LoyaltyCardProps) {
  const { card, filled } = currentCard(loyalty);
  const places = Array.from({ length: STAMPS_PER_CARD }, (_, i) => i + 1);

  return (
    <section aria-label="Raspadinha" className="gm-slot p-3">
      <p className="gm-title text-center leading-tight">{card}º cartão</p>
      <ol className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.25fr)] sm:gap-2">
        {places.map((stamp) => {
          const reward = loyalty.cardRewards[stamp - 1] ?? loyaltyReward({ card, stamp, level });
          const hint = reward.premium > 0 ? "diamond" : "coin";
          const isNext = stamp === filled + 1;
          const isToday = isNext && loyalty.canStamp;
          const last = stamp === STAMPS_PER_CARD;
          const metal = last ? "gold" : "silver";
          return (
            // The card is part of the key: tomorrow's foil must not come up already scratched.
            <li
              key={`${card}-${stamp}`}
              className={`flex min-h-22 flex-col rounded-xl border-2 p-1 ${last ? "col-start-4 row-span-2 row-start-1" : ""} ${
                isToday ? "border-[#e0a21b] bg-[#ffe9a8]" : last ? "border-[#e0a21b] bg-[#fff6d8]" : "border-[#dcbd8c] bg-[#fdf3e0]"
              }`}
            >
              <span className="gm-title text-center text-xs leading-tight text-[#4a2e1b]/80">
                {isToday ? "Raspe!" : isNext ? "Amanhã" : `Dia ${stamp}`}
              </span>
              <span className="relative mt-1 grid flex-1 place-items-center">
                {stamp <= filled && <ScratchedFoil metal={metal} />}
                {(stamp <= filled || isToday) && <Prize reward={reward} big={last} />}
                {isToday && <ScratchFoil label={`Raspar o dia ${stamp}`} hint={hint} metal={metal} disabled={disabled} onOpen={onStamp} />}
                {stamp > filled && !isToday && <Foil hint={hint} metal={metal} />}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-sm leading-snug text-[#4a2e1b]/75">
        {loyalty.restarted ? "Você faltou mais de um dia, e o cartão recomeçou." : "Pode folgar um dia. Se faltar dois seguidos, o cartão recomeça."}
      </p>
    </section>
  );
}

function Prize({ reward: { coins, premium }, big }: { reward: LevelReward; big: boolean }) {
  const parts = [
    { icon: "gm-icon-coin", amount: coins, name: "moedas" },
    { icon: "gm-icon-diamond", amount: premium, name: premium === 1 ? "Diamante" : "Diamantes" },
  ].filter(({ amount }) => amount > 0);
  return (
    <span
      className={`gm-title relative flex flex-col leading-none tabular-nums ${big ? "items-center gap-2 text-base" : "gap-1 text-xs sm:gap-0.5 sm:text-sm"}`}
    >
      {parts.map(({ icon, amount, name }) => (
        <span key={name} className={`flex items-center ${big ? "flex-col gap-1" : "gap-0.5 sm:gap-1"}`}>
          <span aria-hidden className={`gm-icon ${icon} ${big ? "size-8" : "size-4 sm:size-5"}`} />
          {amount.toLocaleString("pt-BR")}
          <span className="sr-only"> {name}</span>
        </span>
      ))}
    </span>
  );
}
