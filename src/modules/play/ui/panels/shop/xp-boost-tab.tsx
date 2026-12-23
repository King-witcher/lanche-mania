"use client";

import { MAX_LEVEL, XP_BOOST_PACKS, xpBoostServings, type XpBoostPack } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { PriceTag } from "../../hud/currency";
import { cx, ui } from "../../theme";
import { canAfford } from "./afford";
import { isNewAt, NewTag } from "./shop-card";

type XpBoostTabProps = { snapshot: GameSnapshot; pending: boolean; onBuy: (packKey: string) => void };

/** Double XP for the next servings (GDD §7): what is left of it and the packs, one a day. */
export function XpBoostTab({ snapshot, pending, onBuy }: XpBoostTabProps) {
  const { servingsLeft, boughtToday } = snapshot.xpBoost;

  if (snapshot.progress.level >= MAX_LEVEL) {
    return <p className="rounded-xl bg-[#c4ecd8] p-4 font-semibold text-[#1f4d3d]">Você já está no nível máximo.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      {servingsLeft > 0 && (
        <p className="rounded-xl bg-[#c4ecd8] p-3 font-semibold text-[#1f4d3d]">
          Ligado: {servingsLeft === 1 ? "falta 1 porção" : `faltam ${formatCoins(servingsLeft)} porções`}.
        </p>
      )}
      {boughtToday && <p className="text-sm text-[#ffb3a3]">Você já comprou o de hoje. O próximo libera às 4 h da manhã.</p>}
      <ul className="grid grid-cols-2 gap-2.5">
        {XP_BOOST_PACKS.map((pack) => (
          <PackCard key={pack.key} pack={pack} snapshot={snapshot} disabled={pending || boughtToday} onBuy={() => onBuy(pack.key)} />
        ))}
      </ul>
    </div>
  );
}

type PackCardProps = { pack: XpBoostPack; snapshot: GameSnapshot; disabled: boolean; onBuy: () => void };

function PackCard({ pack, snapshot: { progress, wallet, xpBoost }, disabled, onBuy }: PackCardProps) {
  const locked = pack.unlockLevel > progress.level;
  const affordable = canAfford(wallet, pack.price);
  const isLargest = pack === XP_BOOST_PACKS.at(-1);
  const servings = formatCoins(xpBoostServings(pack, Math.max(progress.level, pack.unlockLevel)));
  return (
    <li className="gm-board-card relative flex flex-col items-center p-3 text-center">
      {isNewAt(progress.level, pack.unlockLevel) && <NewTag className="absolute top-2 left-2" />}
      <div className={cx("grid h-24 place-items-center", locked && "opacity-80 grayscale")}>
        <span aria-hidden className={cx("gm-icon gm-icon-xp-boost", isLargest ? "size-24" : "size-16")} />
      </div>
      <p className="gm-title mt-2 leading-tight">{pack.name}</p>
      <p className="mt-0.5 mb-2 text-sm">
        <strong className="gm-title text-[#f8c945]">{servings}</strong> {xpBoost.servingsLeft > 0 ? "porções a mais" : "porções"}
      </p>
      <div className="mt-auto flex h-10 w-full items-center justify-center">
        {locked ? (
          <span className="gm-title text-sm text-[#fff6e3]/80">Libera no nível {pack.unlockLevel}</span>
        ) : (
          <button
            type="button"
            disabled={disabled || !affordable}
            onClick={onBuy}
            aria-label={`Comprar ${pack.name}`}
            title={affordable ? undefined : "Saldo insuficiente"}
            className={cx(ui.button, ui.gold, "w-full max-w-36")}
          >
            <PriceTag {...pack.price} />
          </button>
        )}
      </div>
    </li>
  );
}
