"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { SceneHandle } from "./types";

type FollowItemProps = {
  scene: RefObject<SceneHandle | null>;
  itemId: string;
  /** Extra room above the item (for its status bubble), as a share of its height on screen: it zooms too. */
  clearance?: number;
  /** Goes below the item when a HUD block (`data-hud`) would cover the content above it. */
  avoidHud?: boolean;
  children: ReactNode;
};

const GAP = 14;
/** The arrow of a balloon stays off its rounded corners. */
const POINTER_INSET = 22;
/** Room kept for the top bar and the bottom bar. */
const TOP_INSET = 84;
const BOTTOM_INSET = 84;
const SIDE_INSET = 8;

/**
 * Keeps its content next to an item of the scene while the camera moves: above
 * it, or below when there is no room. Positioned by hand every frame, because
 * camera moves do not go through React. `data-side` and `--follow-x` tell the
 * content where the item is, to draw an arrow (see `.gm-balloon`).
 */
export function FollowItem({ scene, itemId, clearance = 0, avoidHud = false, children }: FollowItemProps) {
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
      const above = box.top - (box.bottom - box.top) * clearance - GAP - height;
      const fitsAbove = above >= TOP_INSET && !(avoidHud && underHud(parent, { left, top: above, width, height }));
      const top = fitsAbove ? above : box.bottom + GAP;
      const lowest = parent.clientHeight - BOTTOM_INSET - height;
      element.style.transform = `translate(${Math.round(left)}px, ${Math.round(clamp(top, TOP_INSET, lowest))}px)`;
      element.dataset.side = fitsAbove ? "above" : "below";
      element.style.setProperty("--follow-x", `${Math.round(clamp(box.x - left, POINTER_INSET, width - POINTER_INSET))}px`);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [scene, itemId, clearance, avoidHud]);

  return (
    <div ref={ref} className="pointer-events-none absolute top-0 left-0 z-20 w-max max-w-[calc(100%-1rem)]" style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}

/** Whether a box, in the coordinates of `parent`, touches one of the HUD blocks. */
function underHud(parent: Element, box: { left: number; top: number; width: number; height: number }): boolean {
  const origin = parent.getBoundingClientRect();
  const left = origin.left + box.left;
  const top = origin.top + box.top;
  return [...parent.querySelectorAll("[data-hud]")].some((block) => {
    const hud = block.getBoundingClientRect();
    return left < hud.right && left + box.width > hud.left && top < hud.bottom && top + box.height > hud.top;
  });
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
