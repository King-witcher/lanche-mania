"use client";

import type { RefObject } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { COUNTER_BADGE_CLEARANCE } from "../guide/guide-balloon";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";
import { CounterNumbers } from "./counter-card";

type CounterHoverTipProps = { snapshot: GameSnapshot; itemId: string; scene: RefObject<SceneHandle | null> };

/** What is on a counter, while the mouse is on it. A click shows the same card with the buttons. */
export function CounterHoverTip({ snapshot, itemId, scene }: CounterHoverTipProps) {
  const counter = snapshot.kitchen.counters.find(({ id }) => id === itemId);
  if (!counter) return null;
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={COUNTER_BADGE_CLEARANCE} avoidHud>
      {/* No `gm-pop`: it would bounce at every counter the mouse goes over. */}
      <div role="tooltip" className={counter.servings > 0 ? "gm-frame-wood gm-frame-thin w-68 p-1.5 text-sm" : "gm-frame-wood gm-frame-thin px-1 text-center text-sm"}>
        <CounterNumbers snapshot={snapshot} counter={counter} />
      </div>
    </FollowItem>
  );
}
