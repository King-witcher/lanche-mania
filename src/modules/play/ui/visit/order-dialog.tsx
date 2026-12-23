"use client";

import { useState } from "react";
import { findRecipe, XP_PER_NEIGHBOR_SERVING } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import { servingsText } from "../../application/servings";
import type { NeighborAllowanceView } from "../../application/visit-snapshot";
import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { cx, ui } from "../theme";
import { maxOrderable, orderBlock, type OrderBlock } from "./order-limit";
import { refillText } from "./refill-text";

const QUICK_AMOUNTS = [1, 5, 10];

type OrderDialogProps = {
  counter: CounterView;
  hostName: string;
  allowance: NeighborAllowanceView;
  coins: number;
  isOpen: boolean;
  nowMs: number;
  pending: boolean;
  onOrder: (servings: number) => void;
  onClose: () => void;
};

/** Choose how many servings to eat at a neighbor's counter: the visitor pays, both earn XP. */
export function OrderDialog({ counter, hostName, allowance, coins, isOpen, nowMs, pending, onOrder, onClose }: OrderDialogProps) {
  const [wanted, setWanted] = useState(1);
  const dish = counter.recipeKey ? findRecipe(counter.recipeKey) : undefined;
  const max = maxOrderable(counter, allowance, coins);
  const block = orderBlock(counter, allowance, coins, isOpen);
  const chosen = Math.max(1, Math.min(wanted, max));

  return (
    <Modal title="Pedir no balcão" onClose={onClose}>
      <DialogCard title="Pedir" onClose={onClose}>
        <p className="gm-title text-lg">{dish?.name ?? "Balcão"}</p>
        <p className={cx("mt-1 text-sm", ui.muted)}>
          {servingsText(counter.servings)} no balcão ·{" "}
          <PriceTag currency="coins" amount={counter.pricePerServing} /> cada
        </p>
        <p className="mt-1 text-sm" title="Vale para todos os vizinhos, nas últimas 24 horas">
          Apetite: {allowance.appetiteLeft}/{allowance.appetiteMax} · até metade do balcão por pedido
        </p>

        {block ? (
          <p className="mt-4 gm-note p-3 text-sm">{blockText(block, hostName, allowance, nowMs)}</p>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Menos uma porção"
                onClick={() => setWanted(chosen - 1)}
                disabled={chosen <= 1}
                className={cx(ui.button, ui.wood, "size-9 px-0")}
              >
                −
              </button>
              <span className="min-w-12 text-center gm-title text-3xl tabular-nums">{chosen}</span>
              <button
                type="button"
                aria-label="Mais uma porção"
                onClick={() => setWanted(chosen + 1)}
                disabled={chosen >= max}
                className={cx(ui.button, ui.wood, "size-9 px-0")}
              >
                +
              </button>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {QUICK_AMOUNTS.filter((n) => n < max).map((n) => (
                <button key={n} type="button" onClick={() => setWanted(n)} className={cx(ui.button, ui.wood)}>
                  {n}
                </button>
              ))}
              <button type="button" onClick={() => setWanted(max)} className={cx(ui.button, ui.mint)}>
                Máximo ({max})
              </button>
            </div>
            <p className="mt-4 text-sm">
              Custo: <PriceTag currency="coins" amount={chosen * counter.pricePerServing} /> · +
              {chosen * XP_PER_NEIGHBOR_SERVING} XP para você e +{chosen * XP_PER_NEIGHBOR_SERVING} XP para {hostName}
            </p>
          </>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={cx(ui.button, ui.wood)}>
            {block ? "Fechar" : "Cancelar"}
          </button>
          {!block && (
            <button type="button" onClick={() => onOrder(chosen)} disabled={pending} className={cx(ui.button, ui.primary)}>
              Pedir {servingsText(chosen)}
            </button>
          )}
        </div>
      </DialogCard>
    </Modal>
  );
}

function blockText(block: NonNullable<OrderBlock>, hostName: string, allowance: NeighborAllowanceView, nowMs: number): string {
  switch (block) {
    case "closed":
      return `A lanchonete de ${hostName} fechou. Espere na porta até ela abrir.`;
    case "appetite":
      return `Barriga cheia! Seu apetite volta ${refillText(allowance.appetiteRefillAt, nowMs)}.`;
    case "empty":
      return "Sobrou pouca comida: deixe o resto para os clientes do vizinho.";
    case "coins":
      return "Você não tem moedas para uma porção.";
  }
}
