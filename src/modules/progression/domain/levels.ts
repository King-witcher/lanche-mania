import { MAX_LEVEL, levelRewardFor, xpToReachLevel, type LevelReward } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export type XpState = { xp: number; level: number };

export type LevelGained = { level: number; reward: LevelReward };

export type XpGain = XpState & { levelsGained: LevelGained[] };

/** Highest level whose threshold `xp` has reached, capped at MAX_LEVEL. */
export function levelForXp(xp: number): number {
  let level = 1;
  while (level < MAX_LEVEL && xp >= xpToReachLevel(level + 1)) level++;
  return level;
}

/** XP keeps accumulating past MAX_LEVEL; only the level is capped. */
export function addXp(state: XpState, amount: number): XpGain {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new DomainError("progression.invalid_xp", undefined, { amount });
  }
  const xp = state.xp + amount;
  const level = Math.max(state.level, levelForXp(xp));
  const levelsGained: LevelGained[] = [];
  for (let reached = state.level + 1; reached <= level; reached++) {
    levelsGained.push({ level: reached, reward: levelRewardFor(reached) });
  }
  return { xp, level, levelsGained };
}

export function xpThresholds(level: number): { current: number; next: number | null } {
  return {
    current: xpToReachLevel(level),
    next: level >= MAX_LEVEL ? null : xpToReachLevel(level + 1),
  };
}
