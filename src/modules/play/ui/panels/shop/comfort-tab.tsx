"use client";

import { COMFORT_LEVELS, type ComfortLevel } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatPercent } from "../../format";
import { cx } from "../../theme";
import { canAfford } from "./afford";
import { BuyButton } from "./buy-button";
import { isNewAt, NewTag } from "./shop-card";

type ComfortTabProps = { snapshot: GameSnapshot; pending: boolean; onImprove: (toLevel: number) => void };

/** Comfort of the whole house (GDD §6): its levels, bought in order. */
export function ComfortTab({ snapshot, pending, onImprove }: ComfortTabProps) {
  const { cafe, progress } = snapshot;
  const next = COMFORT_LEVELS.find(({ level, unlockLevel }) => level > cafe.comfortLevel && unlockLevel > progress.level);
  // Like the rest of the shop: what is unlocked or owned, and only the next one still locked.
  const shown = COMFORT_LEVELS.filter(({ level }) => !next || level <= next.level);
  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5">
        {shown.map((comfort) => (
          <ComfortCard key={comfort.level} comfort={comfort} snapshot={snapshot} pending={pending} onImprove={() => onImprove(comfort.level)} />
        ))}
      </ul>
      <p className="mt-2.5 text-sm text-[#4a2e1b]/80">Metade do ganho vem de mais clientes; a outra, de cada um pagar mais e dar mais XP.</p>
    </>
  );
}

type ComfortCardProps = { comfort: ComfortLevel; snapshot: GameSnapshot; pending: boolean; onImprove: () => void };

function ComfortCard({ comfort: { level, name, bonus, unlockLevel, price }, snapshot, pending, onImprove }: ComfortCardProps) {
  const { cafe, progress, wallet } = snapshot;
  const locked = unlockLevel > progress.level;
  const owned = cafe.comfortLevel >= level;
  return (
    <li className="gm-board-card relative flex flex-col items-center p-3 text-center">
      {!owned && isNewAt(progress.level, unlockLevel) && <NewTag className="absolute top-2 left-2" />}
      <span aria-hidden className={cx("gm-icon gm-icon-seating size-20", locked && !owned && "opacity-80 grayscale")} />
      <p className="gm-title mt-2 leading-tight">{name}</p>
      <p className="mt-0.5 mb-2 text-sm">
        <strong className="gm-title text-[#1f7a55]">+{formatPercent(bonus)}</strong> {level === 1 ? "de ganho do salão" : "no total"}
      </p>
      <div className="mt-auto flex h-10 w-full items-center justify-center">
        {owned ? (
          <span className="gm-title text-sm text-[#1f7a55]">Comprado</span>
        ) : locked ? (
          <span className="gm-title text-sm text-[#4a2e1b]/80">Libera no nível {unlockLevel}</span>
        ) : cafe.comfortLevel + 1 < level ? (
          <span className="gm-title text-sm text-[#4a2e1b]/80">Compre o anterior antes</span>
        ) : (
          <BuyButton price={price} affordable={canAfford(wallet, price)} disabled={pending} label={`Comprar ${name}`} onBuy={onImprove} />
        )}
      </div>
    </li>
  );
}
