"use client";

import Image from "next/image";
import { SEASONINGS } from "@/modules/catalog";
import type { CounterView } from "../application/views";
import { quantityOf, type Pantry } from "../domain/pantry";
import { bonusIfSeasoned, servingsToSeason } from "../domain/seasoning";

type SeasoningRowProps = {
  counter: CounterView;
  pantry: Pantry;
  /** The most servings a click seasons; null for all of them. */
  amount: number | null;
  pending?: boolean;
  onSeason: (seasoningKey: string) => void;
};

/** The player's seasonings that can go on this counter now, each with what it adds and to how many servings. Nothing when none can. */
export function SeasoningRow({ counter, pantry, amount, pending, onSeason }: SeasoningRowProps) {
  const mine = SEASONINGS.map((seasoning) => ({
    ...seasoning,
    servings: servingsToSeason(counter, Math.min(quantityOf(pantry, seasoning.key), amount ?? Number.POSITIVE_INFINITY)),
    bonus: bonusIfSeasoned(counter, seasoning),
  })).filter(({ servings, bonus }) => servings > 0 && bonus > 0);
  if (mine.length === 0) return null;

  return (
    <ul aria-label="Temperar" className="mt-1.5 flex gap-1.5">
      {mine.map(({ key, name, visual, servings, bonus }) => (
        <li key={key} className="flex flex-1">
          <button
            type="button"
            onClick={() => onSeason(key)}
            disabled={pending}
            aria-label={`Temperar com ${name}: +${bonus} em ${servings} porções`}
            title={name}
            className="gm-btn gm-btn-mint w-full gap-0.5! px-0.5! py-0.5! text-sm leading-tight whitespace-nowrap tabular-nums"
          >
            <Image src={visual.sprite} alt="" width={32} height={32} unoptimized className={`${mine.length === 1 ? "size-8" : "size-7"} object-contain`} />
            {/* Side by side, the jars tell them apart. */}
            {mine.length === 1 ? (
              `${name}: +${bonus} em ${servings}`
            ) : (
              <span>
                +{bonus} <span className="block text-xs">em {servings}</span>
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
