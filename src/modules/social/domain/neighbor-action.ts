/**
 * One thing a visitor did at a host's café. Persisted kinds: never rename.
 * - order       ate servings from a counter
 * - help_prep   did one prep step at a stove (only in old records: the steps are gone)
 * - help_clean  cleaned a spoiled stove
 * - help_mess   cleaned a mess on the floor or on a table
 * - rating      gave the café five stars
 */
export type NeighborActionKind = "order" | "help_prep" | "help_clean" | "help_mess" | "rating";

/** What a visitor did for one host without eating: each kind has its own limit. */
export type Favor = { kind: Exclude<NeighborActionKind, "order">; at: Date };

export const helpTimes = (favors: readonly Favor[]): Date[] => favors.filter(({ kind }) => kind !== "rating").map(({ at }) => at);
export const ratingTimes = (favors: readonly Favor[]): Date[] => favors.filter(({ kind }) => kind === "rating").map(({ at }) => at);

/** The helps there are today. */
export type HelpKind = Extract<NeighborActionKind, "help_clean" | "help_mess">;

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
  /** Which mess was cleaned (`help_mess`). */
  messSlot: number | null;
  createdAt: Date;
};

/** Without a host, at a café of the game, which nobody plays: only orders. */
export type NewNeighborAction = Omit<NeighborAction, "id" | "hostId"> & { hostId: string | null };
