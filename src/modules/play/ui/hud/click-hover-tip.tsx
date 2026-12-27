"use client";

import type { RefObject } from "react";
import type { SceneHandle } from "../scene/types";
import { HoverTag } from "./hover-tag";

type ClickHoverTipProps = { scene: RefObject<SceneHandle | null>; itemId: string; text: string };

/** What a click on something that is not furniture does (the door, the mailbox, the player's character), while the mouse is on it. */
export function ClickHoverTip({ scene, itemId, text }: ClickHoverTipProps) {
  return <HoverTag scene={scene} itemId={itemId} title={text} />;
}
