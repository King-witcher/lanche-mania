"use client";

import type { RefObject } from "react";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";

/** The status bubble of a stove floats above it: the balloon starts higher. */
export const STOVE_BUBBLE_CLEARANCE = 0.6;
export const COUNTER_BADGE_CLEARANCE = 0.3;

type GuideBalloonProps = { scene: RefObject<SceneHandle | null>; itemId: string; text: string };

/** Speech balloon pointing at the stove or chair to touch. Clicks go through it to the scene. */
export function GuideBalloon({ scene, itemId, text }: GuideBalloonProps) {
  return (
    <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={STOVE_BUBBLE_CLEARANCE} avoidHud>
      <p className="gm-balloon gm-title max-w-52 text-center text-sm leading-tight">{text}</p>
    </FollowItem>
  );
}
