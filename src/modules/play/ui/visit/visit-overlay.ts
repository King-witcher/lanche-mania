import type { ScreenPoint } from "../scene/types";

/** At most one dialog/panel/tooltip is open on the visit screen. */
export type VisitOverlay =
  | { kind: "order"; counterId: string }
  | { kind: "item-tip"; itemId: string; screen: ScreenPoint }
  | { kind: "neighbors" }
  | null;
