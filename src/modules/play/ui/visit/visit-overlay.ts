import type { Draft } from "../interaction/overlay";

/** At most one dialog/panel/tooltip is open on the visit screen. */
export type VisitOverlay = { kind: "menu" } | { kind: "item-tip"; itemId: string } | { kind: "neighbors" } | Draft | null;
