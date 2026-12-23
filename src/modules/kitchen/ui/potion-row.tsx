"use client";

import Image from "next/image";
import { POTIONS } from "@/modules/catalog";
import type { StoveView } from "../application/views";
import { quantityOf, type Pantry } from "../domain/pantry";
import { formatDuration } from "./format-duration";
import { potionSavingAt } from "./stove-timing";

type PotionRowProps = {
  stove: StoveView;
  nowMs: number;
  pantry: Pantry;
  pending?: boolean;
  onPotion: (potionKey: string) => void;
  /** Goes to the shop, for who has none left. Without it (none unlocked yet), nothing shows. */
  onBuyPotions?: () => void;
};

/** The player's potions, side by side, each with the time it would take off this very dish. Gone once one was used. */
export function PotionRow({ stove, nowMs, pantry, pending, onPotion, onBuyPotions }: PotionRowProps) {
  if (stove.potionKey !== null) return null;
  const mine = POTIONS.filter(({ key }) => quantityOf(pantry, key) > 0);

  if (mine.length === 0) {
    return (
      onBuyPotions && (
        <button type="button" onClick={onBuyPotions} className="mt-1 cursor-pointer text-sm font-semibold underline underline-offset-2">
          Comprar poções
        </button>
      )
    );
  }
  return (
    <ul aria-label="Usar uma poção" className="mt-2 flex gap-1.5">
      {mine.map(({ key, name, savesMs, visual }) => {
        const saving = formatDuration(potionSavingAt(stove, savesMs, nowMs));
        const quantity = quantityOf(pantry, key);
        return (
          <li key={key} className="flex flex-1">
            <button
              type="button"
              onClick={() => onPotion(key)}
              disabled={pending}
              aria-label={`Usar ${name}: tira ${saving}. Você tem ${quantity}.`}
              title={name}
              className="gm-btn gm-btn-mint w-full flex-col gap-0! px-1! py-1! text-sm leading-tight"
            >
              <span className="flex items-center gap-1 text-xs tabular-nums">
                <Image src={visual.sprite} alt="" width={32} height={32} unoptimized className="size-8 object-contain" />×{quantity}
              </span>
              <span className="whitespace-nowrap tabular-nums">−{saving}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
