"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx, ui } from "../theme";

type InfoPopoverProps = {
  /** Accessible name of the trigger, e.g. "Como funciona a reputação". */
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  align?: "left" | "right";
  children: ReactNode;
};

/**
 * A HUD element that explains itself: hovering with a mouse peeks at the
 * card, clicking (or tapping, on touch screens) pins it until a click outside or Esc.
 */
export function InfoPopover({ label, trigger, triggerClassName, align = "left", children }: InfoPopoverProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardId = useId();
  const open = hovered || pinned;

  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setPinned(false);
    };
    // Capture phase: Esc closes the card first, before leaving the layout editor.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setPinned(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, [pinned]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onClick={() => setPinned((value) => !value)}
        className={cx("cursor-help", triggerClassName)}
      >
        {trigger}
      </button>
      {open && (
        // Padding instead of margin: the pointer crosses the gap without closing the card.
        <div className={cx("absolute top-full z-40 pt-2", align === "left" ? "left-0" : "right-0")}>
          <div id={cardId} role="region" aria-label={label} className={cx(ui.tip, "w-88 max-w-[90vw] p-1.5 text-sm")}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
