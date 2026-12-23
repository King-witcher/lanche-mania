import type { CafeView } from "@/modules/cafe/client";
import { findFurniture, type FurnitureKind, type StyleLineKey, type SurfaceKind } from "@/modules/catalog";
import { canOffer, type StoveOffer } from "./stove-offer";

export type PanelKind = "menu" | "shop" | "staff" | "missions" | "neighbors";

/** `lines` shows the same pieces by style line instead of by kind; `chest`, what the player put away; `xp_boost`, the double XP. */
export type ShopSection = FurnitureKind | SurfaceKind | "lines" | "expansion" | "chest" | "xp_boost";

/** At most one dialog/panel/tooltip is open at a time. */
export type Overlay =
  | { kind: "panel"; panel: PanelKind; shopSection?: ShopSection; shopLine?: StyleLineKey }
  | { kind: "recipes"; stoveId: string }
  | { kind: "stove"; stoveId: string }
  | { kind: "item-tip"; itemId: string }
  /** Closing or opening the café. */
  | { kind: "door" }
  /** The player's names and avatar. */
  | { kind: "profile" }
  | { kind: "sell"; itemId: string }
  /** Offers the next level of a stove, or other models in place of the plain one. */
  | { kind: StoveOffer; stoveId: string }
  /** Confirms throwing away the food on a stove or counter. */
  | { kind: "discard"; itemId: string }
  | null;

/** The item was sold, or the stove already improved, on another device: the dialog about it shows nothing. */
export function isMoot(overlay: NonNullable<Overlay>, { items }: Pick<CafeView, "items">): boolean {
  if (overlay.kind === "sell") return !items.some((item) => item.id === overlay.itemId);
  if (overlay.kind !== "upgrade" && overlay.kind !== "swap") return false;
  const stove = findFurniture(items.find((item) => item.id === overlay.stoveId)?.furnitureKey ?? "");
  return !stove || !canOffer(stove, overlay.kind);
}
