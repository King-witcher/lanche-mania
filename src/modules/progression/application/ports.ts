import type { XpState } from "../domain/levels";
import type { EventTally } from "../domain/tallies";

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
  /** Activated missions that were not claimed yet. */
  listOpenMissions(playerId: string): Promise<MissionRecord[]>;
  listClaimedMissionKeys(playerId: string): Promise<string[]>;
  findMission(playerId: string, missionKey: string): Promise<MissionRecord | null>;
  saveMissionProgress(
    playerId: string,
    missionKey: string,
    progress: number,
    completedAt: Date | null,
  ): Promise<void>;
  markClaimed(playerId: string, missionKey: string, now: Date): Promise<void>;
}

export type ProgressionDeps = { progress: ProgressRepository };
