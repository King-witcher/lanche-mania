"use client";

import { MAX_LEVEL, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import { WAITER_CAPACITY_PER_HOUR } from "@/modules/dining/client";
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
        Garçons levam as porções do balcão até as mesas. Cada um atende até {WAITER_CAPACITY_PER_HOUR} clientes por
        hora.
      </p>
      <p className="gm-title mt-3 text-lg">
        Garçons: {count}/{limit} · {formatCoins(Math.round(dining.customersPerHour))} clientes/h
      </p>
      <p className="mt-1 text-sm">
        Os garçons dão conta de {formatCoins(Math.round(facts.waiterCapacity))} clientes/h e a procura agora é de{" "}
        {formatCoins(Math.round(facts.demand))}/h.{" "}
        {facts.limitedBy === "waiters" ? (
          <strong className="text-[#c2403c]">Faltam garçons: contratar mais traz mais clientes.</strong>
        ) : (
          <span className="text-[#4a2e1b]/70">
            Sobram garçons: mais um não traz clientes. Para isso, aumente lugares, decoração ou reputação.
          </span>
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

function levelThatRaisesLimit(level: number, limit: number): number | null {
  for (let next = level + 1; next <= MAX_LEVEL; next++) {
    if (maxWaitersForLevel(next) > limit) return next;
  }
  return null;
}
