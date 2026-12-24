import type { Db } from "@/shared/db";
import type { GuestRecord, VisitRecord, VisitRepository, WordsRecord } from "../application/ports";

export class SqlVisitRepository implements VisitRepository {
  constructor(private readonly db: Db) {}

  async find(visitorId: string): Promise<VisitRecord | null> {
    const [visit] = await this.db<VisitRecord[]>`
      select visitor_id, host_id, path, started_at, seen_at from social.visits
       where visitor_id = ${visitorId}
    `;
    return visit ?? null;
  }

  async listByHost(hostId: string, seenSince: Date, mealsSince: Date): Promise<GuestRecord[]> {
    type Row = VisitRecord & { recipeKey: string | null; orderedAt: Date | null; said: string | null; saidAt: Date | null };
    const rows = await this.db<Row[]>`
      select v.visitor_id, v.host_id, v.path, v.started_at, v.seen_at, v.said, v.said_at, meal.recipe_key, meal.created_at as ordered_at
        from social.visits v
        left join lateral (
          -- Whoever walked somewhere after ordering left the table.
          select a.recipe_key, a.created_at from social.neighbor_actions a
           where a.visitor_id = v.visitor_id and a.host_id = v.host_id and a.kind = 'order'
             and a.created_at > ${mealsSince} and a.created_at >= v.started_at
           order by a.created_at desc
           limit 1
        ) meal on true
       where v.host_id = ${hostId} and v.seen_at > ${seenSince}
       order by v.visitor_id
    `;
    return rows.map(({ recipeKey, orderedAt, said, saidAt, ...visit }) => ({
      ...visit,
      meal: recipeKey && orderedAt ? { recipeKey, orderedAt } : null,
      words: said && saidAt ? { text: said, saidAt } : null,
    }));
  }

  async save({ visitorId, hostId, path, startedAt, seenAt }: VisitRecord): Promise<void> {
    await this.db`
      insert into social.visits (visitor_id, host_id, path, started_at, seen_at)
      values (${visitorId}, ${hostId}, ${this.db.json([...path])}, ${startedAt}, ${seenAt})
      on conflict (visitor_id) do update
        set host_id = excluded.host_id, path = excluded.path,
            started_at = excluded.started_at, seen_at = excluded.seen_at,
            -- What was said in another café stays there.
            said = case when social.visits.host_id = excluded.host_id then social.visits.said end,
            said_at = case when social.visits.host_id = excluded.host_id then social.visits.said_at end
        where social.visits.started_at <= excluded.started_at
    `;
  }

  async renew(visitorId: string, hostId: string, now: Date): Promise<void> {
    await this.db`
      update social.visits set seen_at = ${now}
       where visitor_id = ${visitorId} and host_id = ${hostId} and started_at <= ${now}
    `;
  }

  async say(visitorId: string, hostId: string, { text, saidAt }: WordsRecord, seenSince: Date): Promise<boolean> {
    const { count } = await this.db`
      update social.visits set said = ${text}, said_at = ${saidAt}, seen_at = ${saidAt}
       where visitor_id = ${visitorId} and host_id = ${hostId} and seen_at > ${seenSince}
    `;
    return count > 0;
  }

  /** The row stays, last seen in 1970: deleted, a late walk could not tell that they left after it. */
  async end(visitorId: string, hostId: string, now: Date): Promise<void> {
    await this.db`
      update social.visits set started_at = ${now}, seen_at = 'epoch', said = null, said_at = null
       where visitor_id = ${visitorId} and host_id = ${hostId} and started_at <= ${now}
    `;
  }
}
