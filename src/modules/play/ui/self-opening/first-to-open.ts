import type { Release } from "@/modules/catalog";
import type { LevelUp } from "../level-up/use-level-up";

/** The one dialog that opens by itself now, with what it shows. */
export type SelfOpened =
  | { kind: "level-up"; levelUp: LevelUp }
  | { kind: "refund"; amount: number }
  | { kind: "whats-new"; releases: readonly Release[] }
  | { kind: "scratch-card" };

export type Waiting = {
  levelUp: LevelUp | null;
  /** Coins given back that the player was not told about; 0 for none. */
  refund: number;
  releases: readonly Release[];
  scratchCard: boolean;
};

/** One at a time, always in this order: congratulations, coins given back, what changed, the scratch card of the day. */
export function firstToOpen({ levelUp, refund, releases, scratchCard }: Waiting): SelfOpened | null {
  if (levelUp) return { kind: "level-up", levelUp };
  if (refund > 0) return { kind: "refund", amount: refund };
  if (releases.length > 0) return { kind: "whats-new", releases };
  return scratchCard ? { kind: "scratch-card" } : null;
}
