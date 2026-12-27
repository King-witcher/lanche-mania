import { HIGH_RATING_STARS, STAR_VISIT } from "@/modules/catalog";
import { visitDueAtMs, type StarVisit } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import { DAY, MINUTE } from "@/shared/kernel";
import { formatDecimal } from "../../format";
import { currencyName } from "../../kit/currency";

/** How far the café is from the next visit for its high rating (GDD §6), in one sentence. */
export function starVisitText(starVisit: StarVisit, nowMs: number): string {
  const dueAtMs = visitDueAtMs(starVisit);
  if (dueAtMs !== null) {
    return nowMs < dueAtMs ? `A Aurora volta em ${formatDuration(dueAtMs - nowMs)}.` : "A Aurora está a caminho! Deixe comida no balcão.";
  }
  const { premium, everyMs, streakMinutes } = STAR_VISIT;
  const timeLeft = formatDuration((streakMinutes - starVisit.streakMinutes) * MINUTE);
  const rating = `nota ${formatDecimal(HIGH_RATING_STARS)} ou mais`;
  const gift = `${premium} ${currencyName("premium", premium)}`;
  return starVisit.streakMinutes > 0
    ? `Mais ${timeLeft} servindo com ${rating}, e a Aurora vem deixar ${gift}.`
    : `Sirva por ${timeLeft} com ${rating}: a Aurora vem e deixa ${gift}, até uma vez a cada ${everyMs / DAY} dias.`;
}
