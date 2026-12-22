import type { Db } from "@/shared/db";
import type { MissionRecord, ProgressRepository } from "../application/ports";
import type { XpState } from "../domain/levels";

export class SqlProgressRepository implements ProgressRepository {
  constructor(private readonly db: Db) {}

  async createIfMissing(playerId: string, now: Date): Promise<boolean> {
    const rows = await this.db`
      insert into progression.player_progress (player_id, updated_at)
      values (${playerId}, ${now})
      on conflict (player_id) do nothing
      returning player_id
    `;
    return rows.length > 0;
  }

  async find(playerId: string): Promise<XpState | null> {
    const [row] = await this.db<XpState[]>`
      select xp, level from progression.player_progress where player_id = ${playerId}
    `;
    return row ?? null;
  }

  async lock(playerId: string): Promise<XpState | null> {
    const [row] = await this.db<XpState[]>`
      select xp, level from progression.player_progress
       where player_id = ${playerId}
         for update
    `;
    return row ?? null;
  }

  async save(playerId: string, state: XpState, now: Date): Promise<void> {
    await this.db`
      update progression.player_progress
         set xp = ${state.xp}, level = ${state.level}, updated_at = ${now}
       where player_id = ${playerId}
    `;
  }

  async activateMissions(playerId: string, missionKeys: string[], now: Date): Promise<void> {
    if (missionKeys.length === 0) return;
    const rows = missionKeys.map((missionKey) => ({ playerId, missionKey, activatedAt: now }));
    await this.db`
      insert into progression.mission_progress ${this.db(rows, "playerId", "missionKey", "activatedAt")}
      on conflict (player_id, mission_key) do nothing
    `;
  }

  async listOpenMissions(playerId: string): Promise<MissionRecord[]> {
    return this.db<MissionRecord[]>`
      select mission_key, progress, completed_at, claimed_at
        from progression.mission_progress
       where player_id = ${playerId} and claimed_at is null
    `;
  }

  async findMission(playerId: string, missionKey: string): Promise<MissionRecord | null> {
    const [row] = await this.db<MissionRecord[]>`
      select mission_key, progress, completed_at, claimed_at
        from progression.mission_progress
       where player_id = ${playerId} and mission_key = ${missionKey}
    `;
    return row ?? null;
  }

  async saveMissionProgress(
    playerId: string,
    missionKey: string,
    progress: number,
    completedAt: Date | null,
  ): Promise<void> {
    await this.db`
      update progression.mission_progress
         set progress = ${progress}, completed_at = ${completedAt}
       where player_id = ${playerId} and mission_key = ${missionKey}
    `;
  }

  async markClaimed(playerId: string, missionKey: string, now: Date): Promise<void> {
    await this.db`
      update progression.mission_progress
         set claimed_at = ${now}
       where player_id = ${playerId} and mission_key = ${missionKey}
    `;
  }
}
