import type { NeighborActionKind } from "../domain/neighbor-action";
import type { Stroll } from "../domain/stroll";
import type { VisitRecord } from "./ports";

/** Somebody at a host's café, and their last walk there. */
export type VisitView = Stroll & { visitorId: string; hostId: string; seenAt: number };

export const toVisitView = ({ startedAt, seenAt, ...visit }: VisitRecord): VisitView => ({
  ...visit,
  startedAt: startedAt.getTime(),
  seenAt: seenAt.getTime(),
});

/** What the visitor may still do, over the rolling 24 h window. Timestamps in ms epoch. */
export type AllowanceView = {
  /** Servings the visitor may eat at neighbors (all of them) per window. */
  appetiteMax: number;
  appetiteLeft: number;
  /** When some appetite comes back (oldest order leaves the window); null when nothing is used. */
  appetiteRefillAt: number | null;
  /** Helps the visitor may give THIS host per window. */
  helpsMax: number;
  helpsLeft: number;
  /** When a help comes back; null when all are available. */
  helpsRefillAt: number | null;
};

/** Something a neighbor did at the host's café, for the host's notices. */
export type NeighborActionView = {
  visitorId: string;
  kind: NeighborActionKind;
  recipeKey: string | null;
  servings: number;
  coins: number;
  hostXp: number;
  createdAt: number;
};
