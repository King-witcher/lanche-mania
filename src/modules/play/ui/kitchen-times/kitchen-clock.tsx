"use client";

import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sameContent } from "../clock/now-reader";
import { useNowValue } from "../clock/use-clock";
import { InfoPopover } from "../kit/info-popover";
import { cx } from "../theme";
import { clockFace } from "./clock-face";
import { type FoodOnCounters, foodOnCounters, kitchenTimesAt } from "./kitchen-times";
import { KitchenTimesList } from "./kitchen-times-list";

type KitchenClockProps = { snapshot: GameSnapshot; className: string };

/** Always in sight: how long until the kitchen needs the player, in red when it has nothing to sell or no counter for a dish. The card has the two times. */
export function KitchenClock({ snapshot, className }: KitchenClockProps) {
  const { kitchen } = snapshot;
  const food = foodOnCounters(snapshot);
  const { text, urgent } = useNowValue((nowMs) => clockFace(kitchenTimesAt(kitchen, food, nowMs), nowMs), sameContent);
  return (
    <InfoPopover
      label={`Próximo prato: ${text}. ${urgent ? "A cozinha precisa de você. " : ""}Ver os tempos da cozinha`}
      triggerClassName={cx(className, "whitespace-nowrap", urgent && "gm-chip-urgent")}
      align="right"
      fit
      trigger={
        <>
          <span aria-hidden className="gm-icon gm-icon-clock size-7 sm:size-8" />
          {text}
        </>
      }
    >
      <div className="w-64">
        <Times kitchen={kitchen} food={food} />
      </div>
    </InfoPopover>
  );
}

function Times({ kitchen, food }: { kitchen: GameSnapshot["kitchen"]; food: FoodOnCounters }) {
  return <KitchenTimesList times={useNowValue((nowMs) => kitchenTimesAt(kitchen, food, nowMs), sameContent)} />;
}
