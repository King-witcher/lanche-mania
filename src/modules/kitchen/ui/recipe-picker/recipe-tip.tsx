"use client";

import type { ReactNode } from "react";
import type { Recipe } from "@/modules/catalog";
import { Tip } from "@/shared/tip/tip";
import { formatDuration } from "../format-duration";
import { Coins } from "./coins";
import type { EventDish } from "./event-dish";
import { batchEarnings, batchLastsMs } from "./recipe-menu";

type RecipeTipProps = {
  id: string;
  /** With the tip in its numbers. */
  recipe: Recipe;
  /** When it is only there for some days. */
  event?: Pick<EventDish, "until">;
  tipFactor: number;
  /** Usual flow of the hall, to tell how long the batch lasts. */
  customersPerHour: number;
  /** The card it explains. */
  anchor: HTMLElement;
  pinned: boolean;
  onClose: () => void;
};

/** What does not fit on the card of a dish, and only that: the card already has the time, the cost, and the XP and profit of the whole batch. */
export function RecipeTip({ id, recipe, event, tipFactor, customersPerHour, ...tip }: RecipeTipProps) {
  const { gross } = batchEarnings(recipe);
  const lastsMs = batchLastsMs(recipe, customersPerHour);

  return (
    <Tip id={id} className="w-68" {...tip}>
      <p className="gm-title text-base leading-tight">{recipe.name}</p>
      <p className="mt-0.5 leading-snug">{recipe.description}</p>
      {event && (
        <p className="mt-1 font-semibold leading-snug text-[#a33a1f]">
          Dá para cozinhar até {event.until}. O que já estiver no fogão ou no balcão continua valendo.
        </p>
      )}
      <dl className="mt-1.5">
        <Fact label="Porções">{recipe.servings}</Fact>
        <Fact label="Preço por porção">
          <Coins amount={recipe.pricePerServing} className="size-4" />
        </Fact>
        <Fact label="XP por porção">
          <span className="inline-flex items-center gap-1">
            <span aria-hidden className="gm-icon gm-icon-xp size-4" />
            {recipe.xpPerServing}
          </span>
        </Fact>
        <Fact label="Venda total">
          <Coins amount={gross} className="size-4" />
        </Fact>
        {lastsMs !== null && <Fact label="Vende tudo em">~{formatDuration(lastsMs)}</Fact>}
        <Fact label="Estraga no fogão após">{formatDuration(recipe.freshMs)}</Fact>
      </dl>
      {tipFactor > 1 && <p className="mt-1 text-xs text-[#4a2e1b]/80">Moedas e XP já com a gorjeta de agora.</p>}
    </Tip>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-dashed border-[#4a2e1b]/25 py-0.5 last:border-b-0">
      <dt>{label}</dt>
      <dd className="flex font-bold tabular-nums">{children}</dd>
    </div>
  );
}
