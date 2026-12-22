import { stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { Overlay, PanelKind } from "../interaction/overlay";
import type { GuideTarget } from "./guide-types";

/** What "Mostrar" opens: the shop section, the panel, or the menu of an empty stove. */
export function guideOverlay(target: GuideTarget, snapshot: GameSnapshot, nowMs: number): Overlay {
  switch (target.kind) {
    case "shop":
      return { kind: "panel", panel: "shop", shopSection: target.section };
    case "panel":
      return { kind: "panel", panel: target.panel };
    case "stove": {
      const stove = snapshot.kitchen.stoves.find((s) => s.id === target.stoveId);
      const empty = stove && stoveStatusAt(stove, nowMs) === "empty";
      return { kind: empty ? "recipes" : "stove", stoveId: target.stoveId };
    }
  }
}

/** The toolbar button that leads to the target. */
export function guidePanel(target: GuideTarget | null): PanelKind | null {
  if (target?.kind === "shop") return "shop";
  return target?.kind === "panel" ? target.panel : null;
}
