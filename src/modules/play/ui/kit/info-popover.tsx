"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx, ui } from "../theme";

type InfoPopoverProps = {
  /** Accessible name of the trigger, e.g. "Como funciona a nota da casa". */
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  align?: "left" | "right";
  /** The card is only as wide as its text, for a single sentence. */
  fit?: boolean;
  /** Where the full story is: clicking goes there instead of pinning the card, which only shows on hover. */
  onOpen?: () => void;
  /** Clicking does something right away, which the card explains. */
  onAct?: () => void;
  children: ReactNode;
};

/**
 * A HUD element that explains itself: hovering with a mouse peeks at the
 * card, clicking (or tapping, on touch screens) pins it until a click outside or Esc,
 * or opens a dialog (`onOpen`) or acts (`onAct`) when there is one.
 */
export function InfoPopover({ label, trigger, triggerClassName, align = "left", fit = false, onOpen, onAct, children }: InfoPopoverProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardId = useId();
  const open = hovered || pinned;

  const openDialog = onOpen && (() => {
    // The dialog covers the button, and the pointer may never be seen leaving it.
    setHovered(false);
    onOpen();
  });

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
        aria-haspopup={openDialog && "dialog"}
        aria-expanded={openDialog ? undefined : open}
        aria-controls={open ? cardId : undefined}
        onClick={openDialog ?? onAct ?? (() => setPinned((value) => !value))}
        className={cx(openDialog || onAct ? "cursor-pointer" : "cursor-help", triggerClassName)}
      >
        {trigger}
      </button>
      {open && (
        // Padding instead of margin: the pointer crosses the gap without closing the card.
        <div ref={keepOnScreen} className={cx("absolute top-full z-40 pt-2", align === "left" ? "left-0" : "right-0")}>
          <div id={cardId} role="region" aria-label={label} className={cx(ui.tip, "max-h-[calc(100dvh-9.5rem)] max-w-[90vw] overflow-y-auto p-3 text-sm", fit ? "w-max" : "w-88")}>
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

const SCREEN_MARGIN = 8;

/** On a phone the HUD wraps, and a card aligned to its button could open past the edge of the screen. */
function keepOnScreen(card: HTMLDivElement | null) {
  if (!card) return;
  // React may run this twice on the same card: measure where it would be, not where it was moved to.
  card.style.translate = "";
  const { left, right } = card.getBoundingClientRect();
  const lastX = document.documentElement.clientWidth - SCREEN_MARGIN;
  const shift = left < SCREEN_MARGIN ? SCREEN_MARGIN - left : Math.min(0, lastX - right);
  card.style.translate = `${shift}px 0`;
}
