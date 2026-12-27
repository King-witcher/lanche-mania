"use client";

import type { ReactNode } from "react";
import { MINUTE } from "@/shared/kernel";
import { useNow } from "../clock/use-clock";
import { cx } from "../theme";
import { type KitchenTimes, spoilsSoon } from "./kitchen-times";
import type { NextServing } from "./next-serving";
import { aboutWhenText, whenText } from "./when-text";

/** The three questions of who is about to leave: when the next dish is ready, until when there is food to sell, and until when nothing is lost. */
export function KitchenTimesList({ times }: { times: KitchenTimes }) {
  const nowMs = useNow(MINUTE);
  const { next, food, firstSpoilsAt, spoiled } = times;
  return (
    <dl>
      <Time label="Próximo prato" urgent={next.kind === "no_counter"}>
        {nextText(next, nowMs)}
      </Time>
      {food.servings === 0 ? (
        <Time label="Comida no balcão" urgent>
          acabou
        </Time>
      ) : (
        food.endsAt !== null && <Time label="Comida no balcão">{aboutWhenText(food.endsAt, nowMs)}</Time>
      )}
      {firstSpoilsAt !== null && (
        <Time label="Nada estraga até" urgent={spoilsSoon(times, nowMs)}>
          {whenText(firstSpoilsAt, nowMs)}
        </Time>
      )}
      {spoiled > 0 && (
        <Time label="Já estragou" urgent>
          {spoiled === 1 ? "1 prato" : `${spoiled} pratos`}
        </Time>
      )}
    </dl>
  );
}

function nextText(next: NextServing, nowMs: number): string {
  switch (next.kind) {
    case "now":
      return "pronto!";
    case "at":
      return whenText(next.at, nowMs);
    case "no_counter":
      return "sem balcão livre";
    case "nothing_cooking":
      return "nada no fogo";
  }
}

const Time = ({ label, urgent, children }: { label: string; urgent?: boolean; children: ReactNode }) => (
  <div className="flex justify-between gap-3 py-0.5 tabular-nums">
    <dt>{label}</dt>
    <dd className={cx("font-bold", urgent && "text-[#c2403c]")}>{children}</dd>
  </div>
);
