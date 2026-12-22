"use client";

import { MAX_LEVEL, maxWaitersForLevel, waiterHirePrice } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/snapshot";
import { PriceTag } from "../hud/currency";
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

  return (
    <PanelShell title="Equipe" onClose={onClose}>
      <p className="text-sm text-[#4a2e1b]/70">
        Garçons levam as porções do balcão até as mesas. Mais garçons, mais clientes atendidos por hora.
      </p>
      <p className="mt-3 font-semibold">
        Garçons: {count}/{limit} · {formatCoins(Math.round(dining.customersPerHour))} clientes/h
      </p>
      <ul className="mt-2 divide-y divide-[#8a5a33]/10">
        {dining.waiters.map((waiter) => (
          <li key={waiter.id} className="flex items-center gap-3 py-2">
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[#3b2414] text-xs font-bold text-white">
              {waiter.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-medium">{waiter.name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-xl bg-[#f1e2cc]/60 p-4">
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
