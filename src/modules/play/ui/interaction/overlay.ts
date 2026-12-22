import type { ScreenPoint } from "../scene/types";

export type PanelKind = "shop" | "staff" | "missions";

/** At most one dialog/panel/tooltip is open at a time. */
export type Overlay =
  | { kind: "panel"; panel: PanelKind }
  | { kind: "recipes"; stoveId: string }
  | { kind: "stove"; stoveId: string }
  | { kind: "item-tip"; itemId: string; screen: ScreenPoint }
  | { kind: "sell"; itemId: string }
  | null;
