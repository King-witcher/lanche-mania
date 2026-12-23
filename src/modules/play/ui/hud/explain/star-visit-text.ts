import { STAR_VISIT } from "@/modules/catalog";
import { visitDueAtMs, type DiningView } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import { DAY, MINUTE } from "@/shared/kernel";
import { currencyName } from "../currency";

/** How far the café is from the next visit for its 5 stars (GDD §6), in one sentence. */
export function starVisitText({ starVisit, opening }: Pick<DiningView, "starVisit" | "opening">, nowMs: number): string {
  const dueAtMs = visitDueAtMs(starVisit);
  if (dueAtMs !== null) {
    if (nowMs < dueAtMs) return `A Aurora volta em ${formatDuration(dueAtMs - nowMs)}.`;
    return opening.isOpen ? "A Aurora está a caminho! Deixe comida no balcão." : "A Aurora vem quando você abrir com comida no balcão.";
  }
  const goal = formatDuration(STAR_VISIT.streakMinutes * MINUTE);
  if (starVisit.streakMinutes > 0) return `Aberta com 5 estrelas há ${formatDuration(starVisit.streakMinutes * MINUTE)}. Com ${goal}, você garante a visita da Aurora.`;
  const { premium, everyMs } = STAR_VISIT;
  const gift = `${premium} ${currencyName("premium", premium)}`;
  return `Mantenha a lanchonete aberta com 5 estrelas por ${goal} seguidas: a Aurora vem e deixa ${gift}, até uma vez a cada ${everyMs / DAY} dias.`;
}
