import type { ChallengeGoal, ChallengeSize, ChallengeTrack } from "@/modules/catalog";
import { Memo, type Db } from "@/shared/db";
import type { ChallengeRecord, ChallengeRepository, NewChallenge } from "../application/challenge-ports";
import type { ChallengeState } from "../domain/challenges/challenge-progress";
import type { RecentChallenge } from "../domain/challenges/draw-challenges";

type ChallengeRow = {
  id: string;
  track: ChallengeTrack;
  size: ChallengeSize;
  challengeKey: string;
  goal: ChallengeGoal;
  rewardCoins: number;
  rewardPremium: number;
  progress: number;
  seen: string[];
  endsAt: Date;
  completedAt: Date | null;
  claimedAt: Date | null;
};

export class SqlChallengeRepository implements ChallengeRepository {
  private readonly open = new Memo<ChallengeRecord[]>();
  private readonly deadlines = new Memo<{ track: ChallengeTrack; endsAt: Date }[]>();
  private readonly received = new Memo<string[]>();

  constructor(private readonly db: Db) {}

  async listOpen(playerId: string): Promise<ChallengeRecord[]> {
    return this.open.read(playerId, async () => {
      const rows = await this.db<ChallengeRow[]>`
        select id, track, size, challenge_key, goal, reward_coins, reward_premium,
               progress, seen, ends_at, completed_at, claimed_at
          from progression.challenges
         where player_id = ${playerId} and claimed_at is null and expired_at is null
         order by opened_at, id
      `;
      return rows.map(toRecord);
    });
  }

  async findAll(playerId: string, ids: readonly string[]): Promise<ChallengeRecord[]> {
    if (ids.length === 0) return [];
    const rows = await this.db<ChallengeRow[]>`
      select id, track, size, challenge_key, goal, reward_coins, reward_premium,
             progress, seen, ends_at, completed_at, claimed_at
        from progression.challenges
       where id = any(${ids as string[]}::uuid[]) and player_id = ${playerId}
    `;
    return rows.map(toRecord);
  }

  async latestDeadlines(playerId: string, since: Date): Promise<{ track: ChallengeTrack; endsAt: Date }[]> {
    return this.deadlines.read(
      `${playerId}:${since.getTime()}`,
      async () => this.db<{ track: ChallengeTrack; endsAt: Date }[]>`
        select track, max(ends_at) as ends_at
          from progression.challenges
         where player_id = ${playerId} and ends_at > ${since}
         group by track
      `,
    );
  }

  async listRecent(playerId: string, track: ChallengeTrack, limit: number): Promise<RecentChallenge[]> {
    return this.db<RecentChallenge[]>`
      select challenge_key as key, goal
        from progression.challenges
       where player_id = ${playerId} and track = ${track}
       order by ends_at desc, id desc
       limit ${limit}
    `;
  }

  async listReceived(playerId: string, specialKeys: readonly string[]): Promise<string[]> {
    if (specialKeys.length === 0) return [];
    return this.received.read(`${playerId}:${specialKeys.join()}`, async () => {
      const rows = await this.db<{ challengeKey: string }[]>`
        select challenge_key
          from progression.challenges
         where player_id = ${playerId} and track = 'special'
           and challenge_key = any(${specialKeys as string[]}::text[])
      `;
      return rows.map((row) => row.challengeKey);
    });
  }

  async add(playerId: string, challenges: readonly (NewChallenge & ChallengeState)[], now: Date): Promise<void> {
    // One at a time keeps the order they are shown in (uuidv7) and the goal typed as jsonb; it is at most a few a day.
    for (const { track, size, key, goal, reward, progress, endsAt } of challenges) {
      await this.db`
        insert into progression.challenges
               (player_id, track, size, challenge_key, goal, reward_coins, reward_premium, progress, opened_at, ends_at)
        values (${playerId}, ${track}, ${size}, ${key}, ${this.db.json(goal)},
                ${reward.coins}, ${reward.premium}, ${progress}, ${now}, ${endsAt})
      `;
    }
    this.open.forget(playerId);
    this.deadlines.clear();
    this.received.clear();
  }

  async saveProgress(
    playerId: string,
    id: string,
    { progress, seen }: ChallengeState,
    completedAt: Date | null,
  ): Promise<void> {
    await this.db`
      update progression.challenges
         set progress = ${progress}, seen = ${seen as string[]}::text[], completed_at = ${completedAt}
       where id = ${id} and player_id = ${playerId}
    `;
    this.open.change(playerId, (known) =>
      known.map((challenge) => (challenge.id === id ? { ...challenge, progress, seen, completedAt } : challenge)),
    );
  }

  async expire(playerId: string, now: Date): Promise<void> {
    await this.db`
      update progression.challenges
         set expired_at = ${now}
       where player_id = ${playerId} and claimed_at is null and expired_at is null
         and completed_at is null and ends_at <= ${now}
    `;
    this.open.change(playerId, (known) => known.filter(({ completedAt, endsAt }) => completedAt || endsAt > now));
  }

  async markClaimed(playerId: string, ids: readonly string[], now: Date): Promise<void> {
    if (ids.length === 0) return;
    await this.db`
      update progression.challenges
         set claimed_at = ${now}
       where id = any(${ids as string[]}::uuid[]) and player_id = ${playerId}
    `;
    this.open.change(playerId, (known) => known.filter(({ id }) => !ids.includes(id)));
  }
}

function toRecord({ challengeKey, rewardCoins, rewardPremium, ...row }: ChallengeRow): ChallengeRecord {
  return { ...row, key: challengeKey, reward: { coins: rewardCoins, premium: rewardPremium } };
}
