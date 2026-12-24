"use client";

import type { RefObject } from "react";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";

type ClickHoverTipProps = { scene: RefObject<SceneHandle | null>; itemId: string; text: string; clearance?: number };

/** What a click on something that is not furniture does (the door, the mailbox, the player's character), while the mouse is on it. */
export function ClickHoverTip({ scene, itemId, text, clearance }: ClickHoverTipProps) {
  return (
    <FollowItem scene={scene} itemId={itemId} clearance={clearance} avoidHud>
      <div role="tooltip" className="gm-frame-wood gm-frame-thin max-w-60 px-1 text-center text-sm">
        <p className="gm-title text-base leading-tight">{text}</p>
      </div>
    </FollowItem>
  );
}
