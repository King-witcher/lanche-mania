"use client";

import Image from "next/image";
import { type ReactNode, useRef } from "react";
import { COMFORT_LEVELS, findComfort, type ComfortLevel } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { formatPercent } from "../../format";
import { cx } from "../../theme";
import { canAfford } from "../../kit/afford";
import { BuyButton } from "../../kit/buy-button";
import { isNewAt, MissionTag, NewTag, ShopGrid } from "./shop-card";

/** The next one takes the place of the one just bought: a double tap must not buy both. */
const DOUBLE_TAP_MS = 400;
/** How many still to be bought are shown: a row of the shop. The others come little by little. */
const IN_SIGHT = 4;

type ComfortTabProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  /** The current mission asks for it. */
  wanted: boolean;
  onImprove: (toLevel: number) => void;
};

/** Comfort of the whole house (GDD §6): bought in order, so only the next one has a button. After what comes next, what the house already has. */
export function ComfortTab({ snapshot, pending, wanted, onImprove }: ComfortTabProps) {
  const { comfortLevel } = snapshot.cafe;
  const { level: playerLevel } = snapshot.progress;
  const boughtAt = useRef(Number.NEGATIVE_INFINITY);
  const improve = (toLevel: number) => {
    if (performance.now() - boughtAt.current < DOUBLE_TAP_MS) return;
    boughtAt.current = performance.now();
    onImprove(toLevel);
  };
  const owned = COMFORT_LEVELS.filter(({ level }) => level <= comfortLevel);
  const missing = COMFORT_LEVELS.filter(({ level }) => level > comfortLevel);
  const [next, ...later] = missing.slice(0, IN_SIGHT);

  return (
    <>
      <p className="mb-2.5 text-sm">
        <strong className="gm-title">Conforto da casa: +{formatPercent(findComfort(comfortLevel)?.bonus ?? 0)}.</strong>
        {missing.length > IN_SIGHT && " Novos níveis liberam outras melhorias."}
      </p>
      <ShopGrid>
        {next && (
          <ComfortCard comfort={next} wanted={wanted} isNew={isNewAt(playerLevel, next.unlockLevel)} locked={next.unlockLevel > playerLevel}>
            {next.unlockLevel > playerLevel ? (
              <Note>Libera no nível {next.unlockLevel}</Note>
            ) : (
              <BuyButton
                price={next.price}
                affordable={canAfford(snapshot.wallet, next.price)}
                disabled={pending}
                label={`Comprar ${next.name}`}
                onBuy={() => improve(next.level)}
              />
            )}
          </ComfortCard>
        )}
        {later.map((comfort) => (
          <ComfortCard key={comfort.level} comfort={comfort} locked>
            <Note>{comfort.unlockLevel > playerLevel ? `Libera no nível ${comfort.unlockLevel}` : "Vem depois das outras"}</Note>
          </ComfortCard>
        ))}
        {owned.map((comfort) => (
          <ComfortCard key={comfort.level} comfort={comfort}>
            <span className="gm-title text-[#1f7a55]">Na casa</span>
          </ComfortCard>
        ))}
      </ShopGrid>
    </>
  );
}

type ComfortCardProps = { comfort: ComfortLevel; wanted?: boolean; isNew?: boolean; locked?: boolean; children: ReactNode };

function ComfortCard({ comfort: { level, name, bonus, sprite }, wanted, isNew, locked, children }: ComfortCardProps) {
  const gain = bonus - (findComfort(level - 1)?.bonus ?? 0);
  return (
    <li data-wanted={wanted || undefined} className="gm-board-card relative flex flex-col items-center p-3 text-center">
      {wanted && <MissionTag className="absolute top-2 left-2" />}
      {!wanted && isNew && <NewTag className="absolute top-2 left-2" />}
      <Image
        src={sprite}
        alt=""
        width={96}
        height={96}
        unoptimized
        className={cx("size-20 object-contain", locked && "opacity-80 grayscale")}
      />
      <p className="gm-title mt-2 leading-tight">{name}</p>
      <p className="mb-2 text-sm font-bold text-[#1f7a55]">+{formatPercent(gain)}</p>
      <div className="mt-auto flex min-h-10 w-full items-center justify-center">{children}</div>
    </li>
  );
}

const Note = ({ children }: { children: ReactNode }) => <span className="gm-title text-sm text-[#4a2e1b]/80">{children}</span>;
