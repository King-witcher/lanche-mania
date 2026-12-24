/**
 * One thing a visitor did at a host's café. Persisted kinds: never rename.
 * - order       ate servings from a counter
 * - help_prep   did one prep step at a stove (only in old records: the steps are gone)
 * - help_clean  cleaned a spoiled stove
 * - rating      gave the café five stars
 */
export type NeighborActionKind = "order" | "help_prep" | "help_clean" | "rating";

/** What a visitor did for one host without eating: each kind has its own limit. */
export type Favor = { kind: Exclude<NeighborActionKind, "order">; at: Date };

export const helpTimes = (favors: readonly Favor[]): Date[] => favors.filter(({ kind }) => kind !== "rating").map(({ at }) => at);
export const ratingTimes = (favors: readonly Favor[]): Date[] => favors.filter(({ kind }) => kind === "rating").map(({ at }) => at);

export type NeighborAction = {
  id: string;
  visitorId: string;
  hostId: string;
  kind: NeighborActionKind;
  recipeKey: string | null;
  servings: number;
  /** Coins the host received (orders). */
  coins: number;
  /** XP the host received (orders). */
  hostXp: number;
  createdAt: Date;
};

export type NewNeighborAction = Omit<NeighborAction, "id">;
