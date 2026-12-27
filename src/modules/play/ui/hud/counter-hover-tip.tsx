"use client";

import type { RefObject } from "react";
import { findFurniture } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { COUNTER_BADGE_CLEARANCE } from "../guide/guide-balloon";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";
import { CounterNumbers } from "./counter-card";
import { HoverTag } from "./hover-tag";

type CounterHoverTipProps = { snapshot: GameSnapshot; itemId: string; scene: RefObject<SceneHandle | null> };

/** What is on a counter, while the mouse is on it. A click shows the same card with the buttons. */
export function CounterHoverTip({ snapshot, itemId, scene }: CounterHoverTipProps) {
  const counter = snapshot.kitchen.counters.find(({ id }) => id === itemId);
  if (!counter) return null;
  if (counter.servings === 0) {
    const item = snapshot.cafe.items.find(({ id }) => id === itemId);
    return (
      <HoverTag scene={scene} itemId={itemId} clearance={COUNTER_BADGE_CLEARANCE} title={item && findFurniture(item.furnitureKey)?.name}>
        <p className="font-semibold">Vazio</p>
      </HoverTag>
    );
  }
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={COUNTER_BADGE_CLEARANCE} avoidHud>
      {/* No `gm-pop`: it would bounce at every counter the mouse goes over. */}
      <div role="tooltip" className="gm-frame-wood gm-frame-thin w-68 p-1.5 text-sm">
        <CounterNumbers snapshot={snapshot} counter={counter} />
      </div>
    </FollowItem>
  );
}
