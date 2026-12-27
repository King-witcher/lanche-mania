"use client";

import type { ReactNode, RefObject } from "react";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";

type HoverTagProps = {
  scene: RefObject<SceneHandle | null>;
  itemId: string;
  clearance?: number;
  title: ReactNode;
  /** A short line or two under the title. */
  children?: ReactNode;
};

/** What the mouse is on, in a few words: a dark tag, like the names of the players. What has a table of numbers or buttons is a wooden card. */
export function HoverTag({ scene, itemId, clearance, title, children }: HoverTagProps) {
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={clearance} avoidHud>
      {/* No `gm-pop`: it would bounce at every piece the mouse goes over. */}
      <div role="tooltip" className="gm-hover-tag max-w-60 text-center text-xs">
        <p className="gm-title text-sm leading-tight">{title}</p>
        {children}
      </div>
    </FollowItem>
  );
}
