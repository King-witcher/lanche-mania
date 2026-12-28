"use client";

import type { ReactNode } from "react";
import { MINUTE } from "@/shared/kernel";
import { useNow } from "../clock/use-clock";
import { cx } from "../theme";
import type { KitchenTimes } from "./kitchen-times";
import type { NextServing } from "./next-serving";
import { aboutWhenText, whenText } from "./when-text";

/** The two questions of who is about to leave: when the next dish is ready, and until when there is food to sell. */
export function KitchenTimesList({ times: { next, food } }: { times: KitchenTimes }) {
  const nowMs = useNow(MINUTE);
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
