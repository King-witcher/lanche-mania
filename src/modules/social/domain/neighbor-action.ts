/**
 * One thing a visitor did at a host's café. Persisted kinds: never rename.
 * - order       ate servings from a counter
 * - help_prep   did one prep step at a stove
 * - help_clean  cleaned a spoiled stove
 */
export type NeighborActionKind = "order" | "help_prep" | "help_clean";

export type HelpKind = Exclude<NeighborActionKind, "order">;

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
