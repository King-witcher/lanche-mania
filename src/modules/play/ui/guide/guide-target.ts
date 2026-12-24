import { stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { Overlay, PanelKind } from "../interaction/overlay";
import { DOOR_ID } from "../scene/types";
import type { GuideTarget } from "./guide-types";

/** What "Mostrar" opens: the shop section, the panel, the card of the door or of a chair, or the menu of an empty stove. */
export function guideOverlay(target: GuideTarget, snapshot: GameSnapshot, nowMs: number): Overlay {
  switch (target.kind) {
    case "shop":
      return { kind: "panel", panel: "shop", shopSection: target.section };
    case "panel":
      return { kind: "panel", panel: target.panel };
    case "door":
      return { kind: "door" };
    case "chair":
      return { kind: "item-tip", itemId: target.itemId };
    case "stove": {
      const stove = snapshot.kitchen.stoves.find((s) => s.id === target.stoveId);
      const empty = stove && stoveStatusAt(stove, nowMs) === "empty";
      return { kind: empty ? "recipes" : "stove", stoveId: target.stoveId };
    }
  }
}

/** What the balloon points at in the scene. */
export function guideItemId(target: GuideTarget | null): string | null {
  if (target?.kind === "door") return DOOR_ID;
  if (target?.kind === "chair") return target.itemId;
  return target?.kind === "stove" ? target.stoveId : null;
}

/** The toolbar button that leads to the target. */
export function guidePanel(target: GuideTarget | null): PanelKind | null {
  if (target?.kind === "shop") return "shop";
  return target?.kind === "panel" ? target.panel : null;
}
