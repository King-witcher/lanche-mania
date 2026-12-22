import type { FurnitureKind, StyleLineKey, SurfaceKind } from "@/modules/catalog";

export type PanelKind = "menu" | "shop" | "staff" | "missions" | "neighbors";

/** `lines` shows the same pieces by style line instead of by kind; `chest`, what the player put away. */
export type ShopSection = FurnitureKind | SurfaceKind | "lines" | "expansion" | "chest";

/** At most one dialog/panel/tooltip is open at a time. */
export type Overlay =
  | { kind: "panel"; panel: PanelKind; shopSection?: ShopSection; shopLine?: StyleLineKey }
  | { kind: "recipes"; stoveId: string }
  | { kind: "stove"; stoveId: string }
  | { kind: "item-tip"; itemId: string }
  /** Closing or opening the café. */
  | { kind: "door" }
  | { kind: "sell"; itemId: string }
  /** Confirms throwing away the food on a stove or counter. */
  | { kind: "discard"; itemId: string }
  | null;
