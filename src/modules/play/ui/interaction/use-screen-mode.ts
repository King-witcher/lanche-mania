"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { SceneCell, SceneView } from "../scene/types";
import { initialPlacement, nextRotation, placementFits, type Placement, type ScreenMode } from "./screen-mode";

/** Play / edit / place state machine, plus R (rotate) and Esc (back) shortcuts. */
export function useScreenMode(cafe: CafeView) {
  const [mode, setMode] = useState<ScreenMode>({ kind: "play" });

  const placementValid = mode.kind === "place" && placementFits(cafe, mode.placement);

  const startBuy = useCallback(
    (furnitureKey: string) =>
      setMode((current) => ({
        kind: "place",
        placement: initialPlacement(cafe, furnitureKey),
        returnTo: current.kind === "edit" ? "edit" : "play",
      })),
    [cafe],
  );

  const startMove = useCallback(
    (itemId: string) => {
      const item = cafe.items.find((i) => i.id === itemId);
      if (!item) return;
      const placement: Placement = { furnitureKey: item.furnitureKey, x: item.x, y: item.y, rotation: item.rotation, movingItemId: item.id };
      setMode({ kind: "place", placement, returnTo: "edit" });
    },
    [cafe.items],
  );

  const updatePlacement = useCallback((change: (placement: Placement) => Placement) => {
    setMode((current) => (current.kind === "place" ? { ...current, placement: change(current.placement) } : current));
  }, []);

  const movePlacement = useCallback(
    (cell: SceneCell) => updatePlacement((p) => (p.x === cell.x && p.y === cell.y ? p : { ...p, ...cell })),
    [updatePlacement],
  );
  const rotatePlacement = useCallback(
    () => updatePlacement((p) => ({ ...p, rotation: nextRotation(p.rotation) })),
    [updatePlacement],
  );

  /** Leaves placement (back to where it started) or edit mode. */
  const back = useCallback(() => {
    setMode((current) => {
      if (current.kind === "place") {
        return current.returnTo === "edit" ? { kind: "edit", selectedId: current.placement.movingItemId } : { kind: "play" };
      }
      return { kind: "play" };
    });
  }, []);

  const toggleEdit = useCallback(
    () => setMode((current) => (current.kind === "play" ? { kind: "edit", selectedId: null } : { kind: "play" })),
    [],
  );
  const select = useCallback((selectedId: string | null) => setMode({ kind: "edit", selectedId }), []);

  useEffect(() => {
    if (mode.kind === "play") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.target instanceof HTMLInputElement) return;
      if (event.key === "Escape") back();
      if ((event.key === "r" || event.key === "R") && mode.kind === "place") rotatePlacement();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode.kind, back, rotatePlacement]);

  const sceneView = useMemo<SceneView>(() => {
    if (mode.kind === "place") {
      const { furnitureKey, x, y, rotation, movingItemId } = mode.placement;
      return {
        mode: "place",
        ghost: { furnitureKey, x, y, rotation, valid: placementValid },
        selectedItemId: null,
        hiddenItemId: movingItemId,
      };
    }
    return {
      mode: mode.kind,
      ghost: null,
      selectedItemId: mode.kind === "edit" ? mode.selectedId : null,
      hiddenItemId: null,
    };
  }, [mode, placementValid]);

  return { mode, setMode, sceneView, placementValid, startBuy, startMove, movePlacement, rotatePlacement, back, toggleEdit, select };
}

export type ScreenModeApi = ReturnType<typeof useScreenMode>;
