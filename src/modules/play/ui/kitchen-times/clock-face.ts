import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { type KitchenTimes, spoilsSoon } from "./kitchen-times";

/** `urgent`: food is being lost, or the café has none to sell. */
export type ClockFace = { text: string; urgent: boolean };

/** What the clock over the scene says: the wait for the next dish, or what the kitchen needs now. */
export function clockFace(times: KitchenTimes, nowMs: number): ClockFace {
  const { next, food, spoiled } = times;
  const urgent = food.servings === 0 || spoiled > 0 || spoilsSoon(times, nowMs);
  if (next.kind === "now") return { text: "Pronto!", urgent };
  if (spoiled > 0) return { text: "Estragou", urgent };
  switch (next.kind) {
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
