"use client";

import type { RefObject } from "react";
import { FollowItem } from "../scene/follow-item";
import { MAILBOX_ID, type SceneHandle } from "../scene/types";

/** What a click on the mailbox does, while the mouse is on it. */
export function MailboxHoverTip({ scene, text }: { scene: RefObject<SceneHandle | null>; text: string }) {
  return (
    <FollowItem scene={scene} itemId={MAILBOX_ID} avoidHud>
      <div role="tooltip" className="gm-frame-wood gm-frame-thin max-w-60 px-1 text-center text-sm">
        <p className="gm-title text-base leading-tight">{text}</p>
      </div>
    </FollowItem>
  );
}
