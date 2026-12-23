"use client";

import { useEffect, useRef, useState } from "react";
import { reserveEsc, takeEsc } from "./esc-first";

/** Crossing a board with the mouse should not flash a tooltip per card. */
const HOVER_DELAY_MS = 250;

type OpenTip<T> = { item: T; anchor: HTMLElement; pinned: boolean };

/**
 * The tooltip of a card, or the one a board shares among its cards. Hover and
 * keyboard focus peek at it; whatever has `data-tip-toggle` (the "i" button)
 * pins it until pressed again, a press outside or Esc.
 */
export function useTip<T extends { key: string }>() {
  const [tip, setTip] = useState<OpenTip<T> | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pinnedTo = tip?.pinned ? tip.anchor : null;

  useEffect(() => {
    reserveEsc();
    return () => clearTimeout(hoverTimer.current);
  }, []);

  useEffect(() => {
    if (!pinnedTo) return;
    const close = () => setTip(null);
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!(target instanceof Element) || target.closest(".gm-tip")) return;
      // The toggle of this same card closes it by itself, on click.
      if (!pinnedTo.contains(target.closest("[data-tip-toggle]"))) close();
    };
    const releaseEsc = takeEsc(close);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      releaseEsc();
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [pinnedTo]);

  const peek = (item: T, anchor: HTMLElement, reason: "hover" | "focus") => {
    clearTimeout(hoverTimer.current);
    const open = () => setTip((current) => (current?.pinned ? current : { item, anchor, pinned: false }));
    if (reason === "focus") open();
    else hoverTimer.current = setTimeout(open, HOVER_DELAY_MS);
  };

  const unpeek = () => {
    clearTimeout(hoverTimer.current);
    setTip((current) => (current?.pinned ? current : null));
  };

  const togglePin = (item: T, anchor: HTMLElement) => {
    clearTimeout(hoverTimer.current);
    setTip((current) => (current?.pinned && current.item.key === item.key ? null : { item, anchor, pinned: true }));
  };

  return { tip, peek, unpeek, togglePin, close: () => setTip(null) };
}
