import type { XpState } from "../domain/levels";
import type { LoyaltyState } from "../domain/loyalty";
import type { XpBoostState } from "../domain/xp-boost";
import type { ChallengeRepository } from "./challenge-ports";
import type { MissionRepository } from "./mission-ports";

export type PlayerLevel = { playerId: string; level: number };

/** XP and level. */
export interface ProgressRepository {
  createIfMissing(playerId: string, now: Date): Promise<void>;
  find(playerId: string): Promise<XpState | null>;
  /** Levels of the given players; players without progress are left out. */
  listLevels(playerIds: readonly string[]): Promise<PlayerLevel[]>;
  save(playerId: string, state: XpState, now: Date): Promise<void>;
}

export interface LoyaltyRepository {
  /** No stamps yet when the player has no card. */
  find(playerId: string): Promise<LoyaltyState>;
  save(playerId: string, state: LoyaltyState & { lastStampedAt: Date }): Promise<void>;
}

export interface XpBoostRepository {
  /** Nothing left when the player never bought one. */
  find(playerId: string): Promise<XpBoostState>;
  save(playerId: string, state: { servingsLeft: number; boughtAt: Date }): Promise<void>;
  /** Updates only the servings of a boost bought before. */
  saveLeft(playerId: string, servingsLeft: number): Promise<void>;
}

export type ProgressionDeps = {
  progress: ProgressRepository;
  missions: MissionRepository;
  challenges: ChallengeRepository;
  loyalty: LoyaltyRepository;
  boosts: XpBoostRepository;
};
