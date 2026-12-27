"use client";

import Image from "next/image";
import type { Supply } from "@/modules/catalog";
import { formatDuration, quantityOf } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useNowValue } from "../clock/use-clock";
import { suppliesIn, supplyTargets, whyNoTarget } from "../interaction/supply-targets";
import { cx, ui } from "../theme";

type PantryTrayProps = {
  snapshot: Pick<GameSnapshot, "kitchen" | "pantry">;
  /** Takes it in hand, to use on the counters or stoves. */
  onPick: (supplyKey: string) => void;
  onShop: () => void;
};

/** What the player bought and did not use yet, right above the toolbar: the café stays in sight, to choose where to use it. */
export function PantryTray({ snapshot: { kitchen, pantry }, onPick, onShop }: PantryTrayProps) {
  const mine = suppliesIn(pantry);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-24 z-20 flex justify-center p-2 sm:bottom-28">
      <section aria-label="Despensa" className={cx(ui.tip, "pointer-events-auto max-w-lg p-1.5")}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="gm-title text-base">Despensa</h2>
          <button type="button" onClick={onShop} className={cx(ui.button, ui.gold, "px-2! py-0.5! text-sm")}>
            Comprar
          </button>
        </div>
        {mine.length === 0 ? (
          <p className="mt-1 text-sm">Vazia. Compre temperos e poções na Loja.</p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap justify-center gap-1.5">
            {mine.map((supply) => (
              <SupplyTile
                key={supply.key}
                supply={supply}
                quantity={quantityOf(pantry, supply.key)}
                kitchen={kitchen}
                onPick={() => onPick(supply.key)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

type SupplyTileProps = {
  supply: Supply;
  quantity: number;
  kitchen: GameSnapshot["kitchen"];
  onPick: () => void;
};

function SupplyTile({ supply, quantity, kitchen, onPick }: SupplyTileProps) {
  /** Null while there is somewhere to use it. */
  const whyNot = useNowValue((nowMs) =>
    Object.keys(supplyTargets(supply, kitchen, nowMs)).length > 0 ? null : whyNoTarget(supply, kitchen, nowMs),
  );
  return (
    <li className="flex">
      <button
        type="button"
        onClick={onPick}
        disabled={whyNot !== null}
        className={cx(ui.button, !whyNot && ui.mint, "w-24 flex-col gap-0! px-1! py-1! text-xs leading-tight")}
      >
        <span className="flex items-center gap-1 tabular-nums">
          <Image src={supply.visual.sprite} alt="" width={40} height={40} unoptimized className="size-10 object-contain" />×{quantity}
        </span>
        <span className="text-center">{supply.name}</span>
        <span className="tabular-nums">{whyNot ?? effectOf(supply)}</span>
      </button>
    </li>
  );
}

const effectOf = (supply: Supply) => (supply.kind === "seasoning" ? `+${supply.bonusPerServing}` : `−${formatDuration(supply.savesMs)}`);
