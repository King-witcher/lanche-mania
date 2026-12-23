"use client";

import { WARM_UP_MS } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { ExplainText, ExplainTip, ExplainTitle } from "./explain/explain-parts";

type DoorTooltipProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  onSetOpen: (isOpen: boolean) => void;
  /** Sets the café to close when the food runs out, or cancels it. */
  onSchedule: (closesWhenEmpty: boolean) => void;
};

/** Card next to the clicked door: what closing does and costs (GDD §6), with the buttons that do it, now or when the food runs out. */
export function DoorTooltip({ snapshot, pending, onSetOpen, onSchedule }: DoorTooltipProps) {
  const { isOpen, warmUpLeftMs, servingsOnCounters, foodLastsMs, closesWhenEmpty } = hallFacts(snapshot);
  const hasFood = servingsOnCounters > 0;
  const lasts = hasFood && foodLastsMs !== null ? `cerca de ${formatDuration(foodLastsMs)}` : null;

  return (
    <div role="status" className={cx(ui.tip, "pointer-events-auto w-80 max-w-full p-1.5 text-sm")}>
      <ExplainTitle>{isOpen ? "Lanchonete aberta" : "Lanchonete fechada"}</ExplainTitle>
      <ExplainText>
        {isOpen
          ? "Vai sair e a comida não dá até você voltar? Feche: ninguém entra e a reputação não muda. Os fogões continuam cozinhando, e o que está no balcão fica guardado."
          : "Ninguém entra e a reputação não muda. Os fogões continuam cozinhando: prato pronto ainda pode estragar."}
      </ExplainText>
      {closesWhenEmpty && (
        <ExplainTip>
          Fechamento agendado: ela fecha sozinha quando a comida do balcão acabar{lasts && `, em ${lasts}`}. Se você servir mais, ela fica aberta até vender tudo.
        </ExplainTip>
      )}
      {warmUpLeftMs > 0 ? (
        <ExplainTip>O movimento está voltando: fica normal em {formatDuration(warmUpLeftMs)}.</ExplainTip>
      ) : (
        <ExplainTip>
          Ao reabrir, os clientes voltam aos poucos: leva {formatDuration(WARM_UP_MS)} para o movimento ficar normal.
          {isOpen && hasFood && !closesWhenEmpty && ` Ainda há comida no balcão: aberta, ela continua vendendo${lasts ? ` por ${lasts}` : ""}.`}
        </ExplainTip>
      )}
      {!isOpen && (
        <ExplainTip>
          Com comida no balcão, dá para agendar antes de sair: ela vende tudo e fecha sozinha, sem perder nota.
        </ExplainTip>
      )}
      {isOpen && (hasFood || closesWhenEmpty) && (
        <button
          type="button"
          onClick={() => onSchedule(!closesWhenEmpty)}
          disabled={pending}
          className={cx(ui.button, ui.primary, "mt-2 w-full")}
        >
          {closesWhenEmpty ? "Cancelar o fechamento" : "Fechar quando a comida acabar"}
        </button>
      )}
      <button
        type="button"
        onClick={() => onSetOpen(!isOpen)}
        disabled={pending}
        className={cx(ui.button, isOpen ? ui.wood : ui.primary, "mt-2 w-full")}
      >
        {isOpen ? "Fechar agora" : "Abrir a lanchonete"}
      </button>
    </div>
  );
}
