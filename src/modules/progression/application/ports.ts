import type { XpState } from "../domain/levels";
import type { LoyaltyState } from "../domain/loyalty";
import type { EventTally } from "../domain/tallies";
import type { XpBoostState } from "../domain/xp-boost";
import type { ChallengeRepository } from "./challenge-ports";

export type PlayerLevel = { playerId: string; level: number };

export type MissionRecord = {
  missionKey: string;
  progress: number;
  completedAt: Date | null;
  claimedAt: Date | null;
};

export interface ProgressRepository {
  createIfMissing(playerId: string, now: Date): Promise<void>;
  find(playerId: string): Promise<XpState | null>;
  /** Levels of the given players; players without progress are left out. */
  listLevels(playerIds: readonly string[]): Promise<PlayerLevel[]>;
  /** Same as find, but locks the row until the transaction ends. */
  lock(playerId: string): Promise<XpState | null>;
  save(playerId: string, state: XpState, now: Date): Promise<void>;

  /** Adds to the player's totals. `tallies` has at most one entry per type and subject. */
  addTallies(playerId: string, tallies: readonly EventTally[]): Promise<void>;
  /** The player's totals since the start. */
  listTallies(playerId: string): Promise<EventTally[]>;

  /** Activates missions; already active (or finished) ones are left untouched. */
  activateMissions(playerId: string, missionKeys: string[], now: Date): Promise<void>;
  /** Every mission activated so far, claimed ones included. */
  listMissions(playerId: string): Promise<MissionRecord[]>;
  findMission(playerId: string, missionKey: string): Promise<MissionRecord | null>;
  saveMissionProgress(
    playerId: string,
    missionKey: string,
    progress: number,
    completedAt: Date | null,
  ): Promise<void>;
  markClaimed(playerId: string, missionKey: string, now: Date): Promise<void>;

  /** No stamps yet when the player has no card. */
  findLoyalty(playerId: string): Promise<LoyaltyState>;
  saveLoyalty(playerId: string, state: { stamps: number; lastStampedAt: Date }): Promise<void>;

  /** Nothing left when the player never bought one. */
  findXpBoost(playerId: string): Promise<XpBoostState>;
  saveXpBoost(playerId: string, state: { servingsLeft: number; boughtAt: Date }): Promise<void>;
  /** Updates only the servings of a boost bought before. */
  saveXpBoostLeft(playerId: string, servingsLeft: number): Promise<void>;
}

export type ProgressionDeps = { progress: ProgressRepository; challenges: ChallengeRepository };
