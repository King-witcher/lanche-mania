import { formatDuration } from "@/modules/kitchen/client";
import { MINUTE } from "@/shared/kernel";
import type { GameSnapshot } from "../../../application/snapshot";
import type { HallFacts } from "../../state/hall-facts";
import { nextServing } from "../../state/next-serving";
import { cx, ui } from "../../theme";

type KitchenTimersProps = { facts: HallFacts; kitchen: GameSnapshot["kitchen"]; nowMs: number };

/** The two times that say when to come back: when the counters run out and when there is a dish to serve. */
export function KitchenTimers({ facts, kitchen, nowMs }: KitchenTimersProps) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-2">
      <Timer label="Comida no balcão" {...foodLeft(facts)} />
      <Timer label="Próximo prato" {...nextDish(kitchen, nowMs)} />
    </dl>
  );
}

type TimerValue = { value: string; urgent?: boolean };

function Timer({ label, value, urgent }: TimerValue & { label: string }) {
  return (
    <div className="gm-slot px-2 py-1.5 text-center">
      <dt className={cx("text-xs", ui.muted)}>{label}</dt>
      <dd className={cx("gm-title text-lg leading-tight tabular-nums", urgent && "text-[#c2403c]")}>{value}</dd>
    </div>
  );
}

function foodLeft({ servingsOnCounters, foodLastsMs, isOpen }: HallFacts): TimerValue {
  if (servingsOnCounters === 0) return { value: "Acabou", urgent: isOpen };
  if (!isOpen) return { value: "Guardada" };
  if (foodLastsMs === null) return { value: "Sem clientes" };
  // An estimate that only changes when a serving is sold: whole minutes, no ticking seconds.
  return { value: `~${formatDuration(Math.ceil(foodLastsMs / MINUTE) * MINUTE)}` };
}

function nextDish(kitchen: GameSnapshot["kitchen"], nowMs: number): TimerValue {
  const next = nextServing(kitchen, nowMs);
  switch (next.kind) {
    case "now":
      return { value: "Pronto!" };
    case "in":
      return { value: formatDuration(next.ms) };
    case "no_counter":
      return { value: "Sem balcão livre", urgent: true };
    case "nothing_cooking":
      return { value: "Nada no fogão", urgent: true };
  }
}
