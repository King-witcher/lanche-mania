"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { Rotation } from "@/modules/catalog";
import type { CafeView, Cell } from "@/modules/cafe/client";
import type { SceneView } from "../scene/types";
import type { TryOn } from "../try-on/try-on";
import {
  chairSeat,
  initialPlacement,
  leavingId,
  movingPlacement,
  placementAt,
  placementFits,
  rotatePlacement as turn,
  seatMarks,
  stepBack,
  type Bought,
  type NewPlacementOptions,
  type Placement,
  type ScreenMode,
} from "./screen-mode";

/** Where to go back to once the item in hand is placed. */
const returnFrom = (mode: ScreenMode) => (mode.kind === "place" ? mode.returnTo : mode.kind === "edit" ? "edit" : "play");

/** Play / use / edit / place / try-on state machine. */
export function useScreenMode(cafe: CafeView) {
  const [mode, setMode] = useState<ScreenMode>({ kind: "play" });
  // A quick gesture (grab, move, drop) can finish before React renders: events read the mode from here.
  const latest = useRef<ScreenMode>(mode);

  const current = useCallback(() => latest.current, []);
  const transition = useCallback((change: (mode: ScreenMode) => ScreenMode) => {
    const next = change(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    setMode(next);
  }, []);

  const startUsing = useCallback((supplyKey: string) => transition(() => ({ kind: "use", supplyKey })), [transition]);

  /** Puts a new item in hand, bought or from the chest. `layout`: the café to look for a free spot in, when it just changed and was not rendered yet. */
  const startPlacing = useCallback(
    (furnitureKey: string, from: NewPlacementOptions = {}, layout: CafeView = cafe) =>
      transition((mode) => ({
        kind: "place",
        placement: initialPlacement(layout, furnitureKey, from),
        returnTo: returnFrom(mode),
        held: false,
      })),
    [cafe, transition],
  );

  /** Picks up a placed item: `held` while it is dragged, otherwise it follows the pointer until a click. */
  const startMove = useCallback(
    (itemId: string, { held }: { held: boolean }) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (!item) return;
      transition((mode) => ({
        kind: "place",
        placement: movingPlacement(item),
        returnTo: returnFrom(mode),
        held,
      }));
    },
    [cafe.items, transition],
  );

  /** From a panel, which only opens while playing or editing. */
  const startTryOn = useCallback(
    (tryOn: TryOn) => transition((mode) => (mode.kind === "play" || mode.kind === "edit" ? { kind: "try-on", tryOn, before: mode } : mode)),
    [transition],
  );

  const setPlacement = useCallback(
    (change: (placement: Placement) => Placement) =>
      transition((mode) => {
        if (mode.kind !== "place") return mode;
        const placement = change(mode.placement);
        return placement === mode.placement ? mode : { ...mode, placement };
      }),
    [transition],
  );
  const movePlacement = useCallback(
    (cell: Cell, wall?: Rotation) => setPlacement((p) => placementAt(cafe, p, cell, wall)),
    [cafe, setPlacement],
  );
  const rotatePlacement = useCallback(() => setPlacement((p) => turn(cafe, p)), [cafe, setPlacement]);

  const back = useCallback(() => transition(stepBack), [transition]);
  /** Nothing selected keeps the offer to buy another one: a click on the floor must not take it away. */
  const select = useCallback(
    (selectedId: string | null) => transition((mode) => ({ kind: "edit", selectedId, bought: !selectedId && mode.kind === "edit" ? mode.bought : undefined })),
    [transition],
  );
  /** The hand is empty after each purchase, in the editor, where the new piece can still be adjusted. */
  const finishPurchase = useCallback((bought: Bought) => transition(() => ({ kind: "edit", selectedId: null, bought })), [transition]);
  const finishEdit = useCallback(() => transition(() => ({ kind: "play" })), [transition]);

  const placementValid = mode.kind === "place" && placementFits(cafe, mode.placement);

  const sceneView = useMemo<SceneView>(() => {
    if (mode.kind === "place") {
      const { furnitureKey, x, y, rotation } = mode.placement;
      return {
        mode: "place",
        ghost: {
          furnitureKey,
          x,
          y,
          rotation,
          valid: placementValid,
          idleChair: placementValid && chairSeat(cafe, mode.placement)?.seat === false,
        },
        selectedItemId: null,
        hiddenItemId: leavingId(cafe, mode.placement),
        seatMarks: seatMarks(cafe, mode.placement),
      };
    }
    return {
      mode: mode.kind === "edit" ? "edit" : "play",
      lookOnly: mode.kind === "try-on",
      ghost: null,
      selectedItemId: mode.kind === "edit" ? mode.selectedId : null,
      hiddenItemId: null,
      seatMarks: mode.kind === "edit" ? seatMarks(cafe, null) : [],
    };
  }, [cafe, mode, placementValid]);

  return {
    mode,
    current,
    sceneView,
    placementValid,
    startUsing,
    startPlacing,
    startMove,
    startTryOn,
    movePlacement,
    rotatePlacement,
    back,
    select,
    finishPurchase,
    finishEdit,
  };
}

export type ScreenModeApi = ReturnType<typeof useScreenMode>;
