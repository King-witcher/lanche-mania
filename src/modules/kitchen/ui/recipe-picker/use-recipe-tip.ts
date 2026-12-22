"use client";

import { useEffect, useRef, useState } from "react";
import type { Recipe } from "@/modules/catalog";
import { reserveEsc, takeEsc } from "./esc-first";

/** Crossing the board with the mouse should not flash a tooltip per card. */
const HOVER_DELAY_MS = 250;

type OpenTip = { recipe: Recipe; anchor: HTMLElement; pinned: boolean };

/**
 * The one tooltip of the board. Hover and keyboard focus peek at it; the "i"
 * button (or the card, on a read-only board) pins it until pressed again, a press outside or Esc.
 */
export function useRecipeTip() {
  const [tip, setTip] = useState<OpenTip | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pinned = tip?.pinned ?? false;

  useEffect(() => {
    reserveEsc();
    return () => clearTimeout(hoverTimer.current);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const close = () => setTip(null);
    const onPointerDown = ({ target }: PointerEvent) => {
      // What pins the tooltip ("i", or the card of a read-only board) toggles by itself on click.
      if (target instanceof Element && !target.closest(".gm-recipe-tip, [data-tip-toggle]")) close();
    };
    const releaseEsc = takeEsc(close);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      releaseEsc();
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [pinned]);

  const peek = (recipe: Recipe, anchor: HTMLElement, reason: "hover" | "focus") => {
    clearTimeout(hoverTimer.current);
    const open = () => setTip((current) => (current?.pinned ? current : { recipe, anchor, pinned: false }));
    if (reason === "focus") open();
    else hoverTimer.current = setTimeout(open, HOVER_DELAY_MS);
  };

  const unpeek = () => {
    clearTimeout(hoverTimer.current);
    setTip((current) => (current?.pinned ? current : null));
  };

  const togglePin = (recipe: Recipe, anchor: HTMLElement) => {
    clearTimeout(hoverTimer.current);
    setTip((current) => (current?.pinned && current.recipe.key === recipe.key ? null : { recipe, anchor, pinned: true }));
  };

  return { tip, peek, unpeek, togglePin, close: () => setTip(null) };
}
