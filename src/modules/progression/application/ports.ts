import type { XpState } from "../domain/levels";

export type MissionRecord = {
  missionKey: string;
  progress: number;
  completedAt: Date | null;
  claimedAt: Date | null;
};

export interface ProgressRepository {
  /** Returns true when the row was created now. */
  createIfMissing(playerId: string, now: Date): Promise<boolean>;
  find(playerId: string): Promise<XpState | null>;
  /** Same as find, but locks the row until the transaction ends. */
  lock(playerId: string): Promise<XpState | null>;
  save(playerId: string, state: XpState, now: Date): Promise<void>;

  /** Activates missions; already active (or finished) ones are left untouched. */
  activateMissions(playerId: string, missionKeys: string[], now: Date): Promise<void>;
  /** Activated missions that were not claimed yet. */
  listOpenMissions(playerId: string): Promise<MissionRecord[]>;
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
