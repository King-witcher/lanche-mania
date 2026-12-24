"use client";

import { WARM_UP_MS } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import { foodLastsText, type HallFacts, hallFacts } from "../state/hall-facts";
import { cx, ui } from "../theme";
import { ExplainText, ExplainTitle } from "./explain/explain-parts";

type DoorTooltipProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  onSetOpen: (isOpen: boolean) => void;
  /** Sets the café to close when the food runs out, or cancels it. */
  onSchedule: (closesWhenEmpty: boolean) => void;
};

/** Card next to the clicked door (GDD §6): the buttons say what they do, the note only what they do not. */
export function DoorTooltip({ snapshot, pending, onSetOpen, onSchedule }: DoorTooltipProps) {
  const facts = hallFacts(snapshot);
  const { isOpen, closesWhenEmpty } = facts;
  const hasFood = facts.servingsOnCounters > 0;
  const note = doorNote(
    facts,
    snapshot.kitchen.stoves.some(({ recipeKey }) => recipeKey !== null),
  );

  return (
    <div role="status" className={cx(ui.tip, "pointer-events-auto w-72 max-w-full p-1.5 text-sm")}>
      <ExplainTitle>{isOpen ? "Lanchonete aberta" : "Lanchonete fechada"}</ExplainTitle>
      {note && <ExplainText>{note}</ExplainText>}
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

/** One short note: it is read by someone about to leave. */
function doorNote({ isOpen, closesWhenEmpty, foodLastsMs, warmUpLeftMs }: HallFacts, isCooking: boolean): string | null {
  if (!isOpen) return isCooking ? "Os fogões continuam ligados: prato pronto pode estragar." : null;
  if (closesWhenEmpty) return foodLastsMs ? `Fecha sozinha em ${foodLastsText(foodLastsMs)}.` : "Fecha sozinha quando a comida acabar.";
  if (warmUpLeftMs > 0) return `Movimento normal em ${formatDuration(warmUpLeftMs)}.`;
  return `Vai sair? Feche para não perder nota. Ao reabrir, o movimento volta em ${formatDuration(WARM_UP_MS)}.`;
}
