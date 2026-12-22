"use client";

import { MAX_LEVEL, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/snapshot";
import { PriceTag } from "../hud/currency";
import { Portrait } from "../hud/portrait";
import { artOf, waiterCharacter } from "../scene/actor-art";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { PanelShell } from "./panel-shell";

type StaffPanelProps = { snapshot: GameSnapshot; pending: boolean; onClose: () => void; onHire: () => void };

export function StaffPanel({ snapshot, pending, onClose, onHire }: StaffPanelProps) {
  const { dining, progress, wallet } = snapshot;
  const count = dining.waiters.length;
  const limit = maxWaitersForLevel(progress.level);
  const price = waiterHirePrice(count);
  const atLimit = count >= limit;
  const nextLevel = levelThatRaisesLimit(progress.level, limit);
  const facts = hallFacts(snapshot);

  return (
    <PanelShell title="Equipe" onClose={onClose}>
      <p className="text-sm text-[#4a2e1b]/70">
        Garçons levam as porções do balcão até as mesas. Cada um cuida de {SEATS_PER_WAITER} lugares.
      </p>
      <p className="gm-title mt-3 text-lg">
        Garçons: {count}/{limit} ·{" "}
        {facts.isOpen ? `${formatCoins(Math.round(dining.customersPerHour))} clientes/h` : "lanchonete fechada"}
      </p>
      <p className="mt-1 text-sm">
        Os garçons cuidam de até {facts.waiterSeats} lugares e o salão tem {facts.seats}.{" "}
        {facts.seats > facts.waiterSeats ? (
          <strong className="text-[#c2403c]">
            Os lugares que sobram não trazem clientes
            {atLimit ? ": guarde essas cadeiras no baú e use o espaço para decorar." : ": contrate mais um garçom."}
          </strong>
        ) : (
          <span className="text-[#4a2e1b]/70">{teamAdvice(facts.seats === facts.waiterSeats, atLimit)}</span>
        )}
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
      <div className="gm-note mt-4 p-4">
        {atLimit ? (
          <p className="text-sm">
            {nextLevel ? `Suba para o nível ${nextLevel} para contratar mais um garçom.` : "Sua equipe está completa."}
          </p>
        ) : (
          <p className="text-sm">
            Contratar mais um garçom: <PriceTag currency="coins" amount={price} />
          </p>
        )}
        <button
          type="button"
          onClick={onHire}
          disabled={pending || atLimit || wallet.coins < price}
          className={cx(ui.button, ui.primary, "mt-3 w-full py-2")}
        >
          Contratar garçom
        </button>
      </div>
    </PanelShell>
  );
}

/** For a hall where every seat has a waiter. */
function teamAdvice(allBusy: boolean, atLimit: boolean): string {
  if (!allBusy) return "Ainda há garçom livre: mais cadeiras nas mesas trazem mais clientes.";
  if (atLimit) return "Na medida: todos os lugares têm garçom. Para atrair mais gente, cuide da decoração e da reputação.";
  return "Na medida: para crescer, contrate mais um e ponha mais cadeiras.";
}

function levelThatRaisesLimit(level: number, limit: number): number | null {
  for (let next = level + 1; next <= MAX_LEVEL; next++) {
    if (maxWaitersForLevel(next) > limit) return next;
  }
  return null;
}
