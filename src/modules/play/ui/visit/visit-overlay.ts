/** At most one dialog/panel/tooltip is open on the visit screen. */
export type VisitOverlay = { kind: "menu" } | { kind: "item-tip"; itemId: string } | { kind: "neighbors" } | { kind: "write-letter"; toId: string } | { kind: "give-gift"; toId: string; note?: string } | null;
