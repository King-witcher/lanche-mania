"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { Rotation } from "@/modules/catalog";
import type { CafeView, Cell } from "@/modules/cafe/client";
import type { SceneView } from "../scene/types";
import {
  initialPlacement,
  movingPlacement,
  placementAt,
  placementFits,
  rotatePlacement as turn,
  seatMarks,
  type NewPlacementOptions,
  type Placement,
  type ScreenMode,
} from "./screen-mode";

/** Play / edit / place state machine. */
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

  /** Puts a new item in hand, bought or from the chest. `layout`: the café to look for a free spot in, when it just changed and was not rendered yet. */
  const startPlacing = useCallback(
    (furnitureKey: string, from: NewPlacementOptions = {}, layout: CafeView = cafe) =>
      transition((mode) => ({
        kind: "place",
        placement: initialPlacement(layout, furnitureKey, from),
        returnTo: mode.kind === "place" ? mode.returnTo : mode.kind,
        held: false,
      })),
    [cafe, transition],
  );

  /** Picks up a placed item: `held` while it is dragged, otherwise it follows the pointer until a click. */
  const startMove = useCallback(
    (itemId: string, { held }: { held: boolean }) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (item) transition(() => ({ kind: "place", placement: movingPlacement(item), returnTo: "edit", held }));
    },
    [cafe.items, transition],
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

  /** One step out: placing → where it started; selected → nothing selected; editing → playing. */
  const back = useCallback(
    () =>
      transition((mode) => {
        if (mode.kind === "place" && mode.returnTo === "edit") return { kind: "edit", selectedId: mode.placement.movingItemId };
        if (mode.kind === "edit" && mode.selectedId) return { kind: "edit", selectedId: null };
        return { kind: "play" };
      }),
    [transition],
  );
  const select = useCallback((selectedId: string | null) => transition(() => ({ kind: "edit", selectedId })), [transition]);
  const finishEdit = useCallback(() => transition(() => ({ kind: "play" })), [transition]);

  const placementValid = mode.kind === "place" && placementFits(cafe, mode.placement);

  const sceneView = useMemo<SceneView>(() => {
    if (mode.kind === "place") {
      const { furnitureKey, x, y, rotation, movingItemId } = mode.placement;
      return {
        mode: "place",
        ghost: { furnitureKey, x, y, rotation, valid: placementValid },
        selectedItemId: null,
        hiddenItemId: movingItemId,
        seatMarks: seatMarks(cafe, mode.placement),
      };
    }
    return {
      mode: mode.kind,
      ghost: null,
      selectedItemId: mode.kind === "edit" ? mode.selectedId : null,
      hiddenItemId: null,
      seatMarks: mode.kind === "edit" ? seatMarks(cafe, null) : [],
      doorIsButton: mode.kind === "play",
    };
  }, [cafe, mode, placementValid]);

  return { mode, current, sceneView, placementValid, startPlacing, startMove, movePlacement, rotatePlacement, back, select, finishEdit };
}

export type ScreenModeApi = ReturnType<typeof useScreenMode>;
