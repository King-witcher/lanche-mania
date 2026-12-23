"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { placeTip } from "./place-tip";

type TipProps = {
  id: string;
  /** The card it explains. */
  anchor: HTMLElement;
  pinned: boolean;
  className: string;
  onClose: () => void;
  children: ReactNode;
};

/**
 * What does not fit on a card. A native popover lives in the browser's top
 * layer, so neither the scrolling board nor its frame can clip it. Mount one
 * per card (`key`): it opens on mount.
 */
export function Tip({ id, anchor, pinned, className, onClose, children }: TipProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const tip = ref.current;
    if (!tip) return;
    const place = () => {
      const size = { width: tip.offsetWidth, height: tip.offsetHeight };
      const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
      const { left, top } = placeTip(anchor.getBoundingClientRect(), size, viewport);
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };
    if (!tip.matches(":popover-open")) tip.showPopover();
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [anchor]);

  return (
    <div
      ref={ref}
      id={id}
      role="tooltip"
      popover="manual"
      // On a phone it may cover the "i" that opened it, so a tap on it closes it too.
      onClick={onClose}
      className={`gm-tip gm-frame-wood gm-frame-thin gm-pop ${className} ${pinned ? "" : "pointer-events-none"}`}
    >
      <div className="px-1.5 py-1 text-sm">{children}</div>
    </div>
  );
}
