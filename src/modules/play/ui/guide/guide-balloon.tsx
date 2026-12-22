"use client";

import type { RefObject } from "react";
import { FollowItem } from "../scene/follow-item";
import type { SceneHandle } from "../scene/types";

/** The status bubble of a stove floats above it: the balloon starts higher. */
const STOVE_BUBBLE_CLEARANCE = 0.6;

type GuideBalloonProps = { scene: RefObject<SceneHandle | null>; stoveId: string; text: string };

/** Speech balloon pointing at the stove to touch. Clicks go through it to the scene. */
export function GuideBalloon({ scene, stoveId, text }: GuideBalloonProps) {
  return (
    <FollowItem key={stoveId} scene={scene} itemId={stoveId} clearance={STOVE_BUBBLE_CLEARANCE} avoidHud>
      <p className="gm-balloon gm-title max-w-52 text-center text-sm leading-tight">{text}</p>
    </FollowItem>
  );
}
