"use client";

import type { ReactNode } from "react";
import { levelForWaiters, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { BuyButton } from "../../kit/buy-button";
import { Portrait } from "../../kit/portrait";
import { artOf, waiterCharacter } from "../../scene/actor-art";
import { hallFacts } from "../../state/hall-facts";
import { cx, ui } from "../../theme";
import { isNewAt, MissionTag, NewTag, ShopGrid } from "./shop-card";

type StaffTabProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  /** The current mission asks for it. */
  wanted: boolean;
  onHire: () => void;
};

/** The waiters: the next one to hire first, then who already works here. */
export function StaffTab({ snapshot, pending, wanted, onHire }: StaffTabProps) {
  const { dining, progress, wallet } = snapshot;
  const count = dining.waiters.length;
  // Whoever hired more than this level allows, before the levels changed, keeps them.
  const limit = Math.max(count, maxWaitersForLevel(progress.level));
  const price = waiterHirePrice(count);
  const nextLevel = levelForWaiters(count + 1);
  const canHire = count < limit;
  const { seats, waiterSeats } = hallFacts(snapshot);
  const unattended = Math.max(0, seats - waiterSeats);

  return (
    <>
      <p className="mb-2.5 text-sm">
        <strong className="gm-title">
          Garçons: {count}/{limit}.
        </strong>{" "}
        O salão tem {seats} lugares
        {unattended > 0 && (
          <>
            , <strong className="text-[#c2403c]">{unattended} sem garçom</strong>
          </>
        )}
        .{nextLevel === null && " Sua equipe está completa."}
      </p>
      <ShopGrid>
        {nextLevel !== null && (
          <StaffCard
            name="Mais um garçom"
            wanted={wanted && canHire}
            art={<span aria-hidden className={cx("gm-icon gm-icon-staff size-24", !canHire && "opacity-80 grayscale")} />}
          >
            {wanted && canHire && <MissionTag className="absolute top-2 left-2" />}
            {!(wanted && canHire) && isNewAt(progress.level, nextLevel) && <NewTag className="absolute top-2 left-2" />}
            {canHire ? (
              <BuyButton
                price={{ currency: "coins", amount: price }}
                affordable={wallet.coins >= price}
                disabled={pending}
                label="Contratar garçom"
                onBuy={onHire}
              />
            ) : (
              <span className="gm-title text-sm text-[#4a2e1b]/80">Libera no nível {nextLevel}</span>
            )}
          </StaffCard>
        )}
        {dining.waiters.map(({ id, name }) => {
          const character = waiterCharacter(name);
          return (
            <StaffCard key={id} name={name} note={character.personality} art={<Portrait art={artOf(character)} big />}>
              <span className="gm-title text-[#1f7a55]">Na equipe</span>
            </StaffCard>
          );
        })}
      </ShopGrid>
    </>
  );
}

type StaffCardProps = { name: string; note?: string; wanted?: boolean; art: ReactNode; children: ReactNode };

function StaffCard({ name, note, wanted, art, children }: StaffCardProps) {
  return (
    <li data-wanted={wanted || undefined} className="gm-board-card relative flex flex-col items-center p-3 text-center">
      <div className="grid h-28 place-items-center">{art}</div>
      <p className="gm-title mt-2 leading-tight">{name}</p>
      {note && <p className={cx("mt-0.5 text-xs", ui.muted)}>{note}</p>}
      <div className="mt-auto flex min-h-10 w-full items-center justify-center pt-1">{children}</div>
    </li>
  );
}
