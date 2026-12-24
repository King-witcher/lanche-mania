import { Memo, type Db } from "@/shared/db";
import type { MissionRecord, PlayerLevel, ProgressRepository } from "../application/ports";
import type { XpState } from "../domain/levels";
import type { LoyaltyState } from "../domain/loyalty";
import type { EventTally } from "../domain/tallies";
import type { XpBoostState } from "../domain/xp-boost";

export class SqlProgressRepository implements ProgressRepository {
  private readonly xp = new Memo<XpState | null>();
  private readonly tallies = new Memo<EventTally[]>();
  private readonly missions = new Memo<MissionRecord[]>();
  private readonly boosts = new Memo<XpBoostState>();

  constructor(private readonly db: Db) {}

  async createIfMissing(playerId: string, now: Date): Promise<void> {
    await this.db`
      insert into progression.player_progress (player_id, updated_at)
      values (${playerId}, ${now})
      on conflict (player_id) do nothing
    `;
  }

  async find(playerId: string): Promise<XpState | null> {
    return this.xp.read(playerId, async () => {
      const [row] = await this.db<XpState[]>`
        select total_xp as xp, level from progression.player_progress where player_id = ${playerId}
      `;
      return row ?? null;
    });
  }

  async listLevels(playerIds: readonly string[]): Promise<PlayerLevel[]> {
    if (playerIds.length === 0) return [];
    return this.db<PlayerLevel[]>`
      select player_id, level from progression.player_progress
       where player_id = any(${playerIds as string[]}::uuid[])
    `;
  }

  async lock(playerId: string): Promise<XpState | null> {
    const [row] = await this.db<XpState[]>`
      select total_xp as xp, level from progression.player_progress
       where player_id = ${playerId}
         for update
    `;
    this.xp.set(playerId, row ?? null);
    return row ?? null;
  }

  async save(playerId: string, { xp, level }: XpState, now: Date): Promise<void> {
    await this.db`
      update progression.player_progress
         set total_xp = ${xp}, level = ${level}, updated_at = ${now}
       where player_id = ${playerId}
    `;
    this.xp.set(playerId, { xp, level });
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

  async activateMissions(playerId: string, missionKeys: string[], now: Date): Promise<void> {
    if (missionKeys.length === 0) return;
    const rows = missionKeys.map((missionKey) => ({ playerId, missionKey, activatedAt: now }));
    await this.db`
      insert into progression.mission_progress ${this.db(rows, "playerId", "missionKey", "activatedAt")}
      on conflict (player_id, mission_key) do nothing
    `;
    this.missions.forget(playerId);
  }

  async listMissions(playerId: string): Promise<MissionRecord[]> {
    return this.missions.read(
      playerId,
      async () => this.db<MissionRecord[]>`
        select mission_key, progress, completed_at, claimed_at
          from progression.mission_progress
         where player_id = ${playerId}
      `,
    );
  }

  async findMission(playerId: string, missionKey: string): Promise<MissionRecord | null> {
    return (await this.listMissions(playerId)).find((mission) => mission.missionKey === missionKey) ?? null;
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
    this.missions.change(playerId, (known) =>
      known.map((mission) => (mission.missionKey === missionKey ? { ...mission, progress, completedAt } : mission)),
    );
  }

  async markClaimed(playerId: string, missionKey: string, now: Date): Promise<void> {
    await this.db`
      update progression.mission_progress
         set claimed_at = ${now}
       where player_id = ${playerId} and mission_key = ${missionKey}
    `;
    this.missions.forget(playerId);
  }

  async findLoyalty(playerId: string): Promise<LoyaltyState> {
    const [row] = await this.db<LoyaltyState[]>`
      select stamps, last_stamped_at, card_rewards from progression.loyalty_cards where player_id = ${playerId}
    `;
    return row ?? { stamps: 0, lastStampedAt: null, cardRewards: [] };
  }

  async saveLoyalty(playerId: string, { stamps, lastStampedAt, cardRewards }: LoyaltyState & { lastStampedAt: Date }): Promise<void> {
    await this.db`
      insert into progression.loyalty_cards (player_id, stamps, last_stamped_at, card_rewards)
      values (${playerId}, ${stamps}, ${lastStampedAt}, ${this.db.json(cardRewards)})
      on conflict (player_id) do update
         set stamps = excluded.stamps, last_stamped_at = excluded.last_stamped_at,
             card_rewards = excluded.card_rewards
    `;
  }

  async findXpBoost(playerId: string): Promise<XpBoostState> {
    return this.boosts.read(playerId, async () => {
      const [row] = await this.db<XpBoostState[]>`
        select servings_left, bought_at from progression.xp_boosts where player_id = ${playerId}
      `;
      return row ?? { servingsLeft: 0, boughtAt: null };
    });
  }

  async saveXpBoost(playerId: string, { servingsLeft, boughtAt }: { servingsLeft: number; boughtAt: Date }): Promise<void> {
    await this.db`
      insert into progression.xp_boosts (player_id, servings_left, bought_at)
      values (${playerId}, ${servingsLeft}, ${boughtAt})
      on conflict (player_id) do update
         set servings_left = excluded.servings_left, bought_at = excluded.bought_at
    `;
    this.boosts.forget(playerId);
  }

  async saveXpBoostLeft(playerId: string, servingsLeft: number): Promise<void> {
    await this.db`
      update progression.xp_boosts set servings_left = ${servingsLeft} where player_id = ${playerId}
    `;
    this.boosts.forget(playerId);
  }
}
