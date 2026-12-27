import { Memo, type Db } from "@/shared/db";
import type { MissionRepository } from "../application/mission-ports";
import type { MissionRecord } from "../domain/advance-path";
import type { EventTally } from "../domain/tallies";

export class SqlMissionRepository implements MissionRepository {
  private readonly missions = new Memo<MissionRecord[]>();
  private readonly tallies = new Memo<EventTally[]>();

  constructor(private readonly db: Db) {}

  async list(playerId: string): Promise<MissionRecord[]> {
    return this.missions.read(
      playerId,
      async () => this.db<MissionRecord[]>`
        select mission_key, progress, completed_at, claimed_at
          from progression.mission_progress
         where player_id = ${playerId}
      `,
    );
  }

  async save(playerId: string, missions: readonly MissionRecord[], now: Date): Promise<void> {
    if (missions.length === 0) return;
    const rows = missions.map(({ missionKey, progress, completedAt }) => ({
      playerId,
      missionKey,
      activatedAt: now,
      progress,
      completedAt,
    }));
    await this.db`
      insert into progression.mission_progress
             ${this.db(rows, "playerId", "missionKey", "activatedAt", "progress", "completedAt")}
      on conflict (player_id, mission_key) do update
         set progress = excluded.progress, completed_at = excluded.completed_at
    `;
    const saved = new Set(missions.map(({ missionKey }) => missionKey));
    this.missions.change(playerId, (known) => [...known.filter(({ missionKey }) => !saved.has(missionKey)), ...missions]);
  }

  async markClaimed(playerId: string, missionKeys: readonly string[], now: Date): Promise<void> {
    if (missionKeys.length === 0) return;
    await this.db`
      update progression.mission_progress
         set claimed_at = ${now}
       where player_id = ${playerId} and mission_key = any(${missionKeys as string[]}::text[])
    `;
    this.missions.change(playerId, (known) =>
      known.map((mission) => (missionKeys.includes(mission.missionKey) ? { ...mission, claimedAt: now } : mission)),
    );
  }

  async listTallies(playerId: string): Promise<EventTally[]> {
    return this.tallies.read(
      playerId,
      async () => this.db<EventTally[]>`
        select event_type, subject, total
          from progression.event_tallies
         where player_id = ${playerId}
      `,
    );
  }

  async addTallies(playerId: string, tallies: readonly EventTally[]): Promise<void> {
    if (tallies.length === 0) return;
    const rows = tallies.map(({ eventType, subject, total }) => ({ playerId, eventType, subject, total }));
    const updated = await this.db<EventTally[]>`
      insert into progression.event_tallies as t ${this.db(rows, "playerId", "eventType", "subject", "total")}
      on conflict (player_id, event_type, subject) do update
         set total = t.total + excluded.total
      returning event_type, subject, total
    `;
    const isUpdated = (known: EventTally) =>
      updated.some(({ eventType, subject }) => eventType === known.eventType && subject === known.subject);
    this.tallies.change(playerId, (known) => [...known.filter((tally) => !isUpdated(tally)), ...updated]);
  }
}
