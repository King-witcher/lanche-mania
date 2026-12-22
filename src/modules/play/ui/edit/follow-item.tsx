"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { SceneHandle } from "../scene/types";

type FollowItemProps = { scene: RefObject<SceneHandle | null>; itemId: string; children: ReactNode };

const GAP = 14;
/** Room kept for the top bar and the bottom bar. */
const TOP_INSET = 84;
const BOTTOM_INSET = 84;
const SIDE_INSET = 8;

/**
 * Keeps its content next to an item of the scene while the camera moves: above
 * it, or below when there is no room. Positioned by hand every frame, because
 * camera moves do not go through React.
 */
export function FollowItem({ scene, itemId, children }: FollowItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const element = ref.current;
      const parent = element?.offsetParent;
      const box = scene.current?.itemScreenBox(itemId);
      if (!element || !parent) return;
      element.style.visibility = box ? "visible" : "hidden";
      if (!box) return;
      const { offsetWidth: width, offsetHeight: height } = element;
      const left = clamp(box.x - width / 2, SIDE_INSET, parent.clientWidth - width - SIDE_INSET);
      const above = box.top - GAP - height;
      const top = above >= TOP_INSET ? above : box.bottom + GAP;
      const lowest = parent.clientHeight - BOTTOM_INSET - height;
      element.style.transform = `translate(${Math.round(left)}px, ${Math.round(clamp(top, TOP_INSET, lowest))}px)`;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [scene, itemId]);

  return (
    <div ref={ref} className="pointer-events-none absolute top-0 left-0 z-20 w-max max-w-[calc(100%-1rem)]" style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
