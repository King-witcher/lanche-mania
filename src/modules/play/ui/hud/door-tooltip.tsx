"use client";

import { WARM_UP_MS } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { ExplainText, ExplainTip, ExplainTitle } from "./explain/explain-parts";

type DoorTooltipProps = { snapshot: GameSnapshot; pending: boolean; onSetOpen: (isOpen: boolean) => void };

/** Card next to the clicked door: what closing does and costs (GDD §6), with the button that does it. */
export function DoorTooltip({ snapshot, pending, onSetOpen }: DoorTooltipProps) {
  const { isOpen, warmUpLeftMs, servingsOnCounters } = hallFacts(snapshot);

  return (
    <div role="status" className={cx(ui.tip, "pointer-events-auto w-80 max-w-full p-1.5 text-sm")}>
      <ExplainTitle>{isOpen ? "Lanchonete aberta" : "Lanchonete fechada"}</ExplainTitle>
      <ExplainText>
        {isOpen
          ? "Vai sair e a comida não dá até você voltar? Feche: ninguém entra e a reputação não muda. Os fogões continuam cozinhando, e o que está no balcão fica guardado."
          : "Ninguém entra e a reputação não muda. Os fogões continuam cozinhando: prato pronto ainda pode estragar."}
      </ExplainText>
      {warmUpLeftMs > 0 ? (
        <ExplainTip>O movimento está voltando: fica normal em {formatDuration(warmUpLeftMs)}.</ExplainTip>
      ) : (
        <ExplainTip>
          Ao reabrir, os clientes voltam aos poucos: leva {formatDuration(WARM_UP_MS)} para o movimento ficar normal.
          {isOpen && servingsOnCounters > 0 && " Ainda há comida no balcão: aberta, ela continua vendendo."}
        </ExplainTip>
      )}
      <button
        type="button"
        onClick={() => onSetOpen(!isOpen)}
        disabled={pending}
        className={cx(ui.button, isOpen ? ui.wood : ui.primary, "mt-2 w-full")}
      >
        {isOpen ? "Fechar a lanchonete" : "Abrir a lanchonete"}
      </button>
    </div>
  );
}
