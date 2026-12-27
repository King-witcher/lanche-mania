"use client";

import { levelForWaiters, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { Portrait } from "../kit/portrait";
import { artOf, waiterCharacter } from "../scene/actor-art";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { PanelShell } from "../kit/panel-shell";
import { BuyButton } from "../kit/buy-button";

type StaffPanelProps = { snapshot: GameSnapshot; pending: boolean; onClose: () => void; onHire: () => void };

export function StaffPanel({ snapshot, pending, onClose, onHire }: StaffPanelProps) {
  const { dining, progress, wallet } = snapshot;
  const count = dining.waiters.length;
  // Whoever hired more than this level allows, before the levels changed, keeps them.
  const limit = Math.max(count, maxWaitersForLevel(progress.level));
  const price = waiterHirePrice(count);
  const atLimit = count >= limit;
  const nextLevel = levelForWaiters(limit + 1);
  const { seats, waiterSeats } = hallFacts(snapshot);
  const unattended = Math.max(0, seats - waiterSeats);

  return (
    <PanelShell title="Equipe" onClose={onClose}>
      <p className="gm-title text-lg">
        Garçons: {count}/{limit}
      </p>
      <p className="mt-1 text-sm">
        Cada um cuida de {SEATS_PER_WAITER} lugares. O salão tem {seats}
        {unattended > 0 && (
          <>
            , <strong className="text-[#c2403c]">{unattended} sem garçom</strong>
          </>
        )}
        .
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {dining.waiters.map(({ id, name }) => {
          const character = waiterCharacter(name);
          return (
            <li key={id} className="gm-slot flex items-center gap-3 px-2 pt-1">
              <Portrait art={artOf(character)} />
              <div className="min-w-0 leading-tight">
                <p className="gm-title">{name}</p>
                <p className={cx("text-xs", ui.muted)}>{character.personality}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 text-center">
        {atLimit ? (
          <p className="gm-note px-4 py-3 text-sm">
            {nextLevel ? `Próximo garçom no nível ${nextLevel}.` : "Sua equipe está completa."}
          </p>
        ) : (
          <BuyButton
            price={{ currency: "coins", amount: price }}
            affordable={wallet.coins >= price}
            disabled={pending}
            label="Contratar garçom"
            className="py-2"
            onBuy={onHire}
          >
            Contratar garçom
          </BuyButton>
        )}
      </div>
    </PanelShell>
  );
}
