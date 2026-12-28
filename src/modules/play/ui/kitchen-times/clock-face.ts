import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import type { KitchenTimes } from "./kitchen-times";

/** `urgent`: the café has no food to sell, or a ready dish has no counter to go to. */
export type ClockFace = { text: string; urgent: boolean };

/** What the clock over the scene says: the wait for the next dish, or what the kitchen needs now. */
export function clockFace({ next, food }: KitchenTimes, nowMs: number): ClockFace {
  const urgent = food.servings === 0;
  switch (next.kind) {
    case "now":
      return { text: "Pronto!", urgent };
    case "no_counter":
      return { text: "Sem balcão", urgent: true };
    case "nothing_cooking":
      return { text: "Vazio", urgent };
    case "at":
      return { text: shortWait(next.at - nowMs), urgent };
  }
}

/** "1h59", "12 min", "1d 3h": whole minutes, so the button neither ticks nor changes size all the time. */
export function shortWait(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / MINUTE));
  const [days, hours] = [Math.floor(minutes / (DAY / MINUTE)), Math.floor((minutes % (DAY / MINUTE)) / (HOUR / MINUTE))];
  const rest = minutes % (HOUR / MINUTE);
  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return rest > 0 ? `${hours}h${String(rest).padStart(2, "0")}` : `${hours}h`;
  return `${minutes} min`;
}
