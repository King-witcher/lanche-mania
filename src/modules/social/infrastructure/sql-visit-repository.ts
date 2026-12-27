import type { Db } from "@/shared/db";
import type { GuestRecord, VisitRecord, VisitRepository } from "../application/ports";
import { placeColumns } from "./cafe-place";

export class SqlVisitRepository implements VisitRepository {
  constructor(private readonly db: Db) {}

  async find(visitorId: string): Promise<VisitRecord | null> {
    const [visit] = await this.db<VisitRecord[]>`
      select visitor_id, place as host_id, path, started_at, seen_at, is_away from social.visits
       where visitor_id = ${visitorId}
    `;
    return visit ?? null;
  }

  async listByHost(hostId: string, seenSince: Date, mealsSince: Date): Promise<GuestRecord[]> {
    type Row = VisitRecord & { recipeKey: string | null; orderedAt: Date | null };
    const rows = await this.db<Row[]>`
      select v.visitor_id, v.place as host_id, v.path, v.started_at, v.seen_at, v.is_away, meal.recipe_key, meal.created_at as ordered_at
        from social.visits v
        left join lateral (
          -- Whoever walked somewhere after ordering left the table. An order at a resident's has no host.
          select a.recipe_key, a.created_at from social.neighbor_actions a
           where a.visitor_id = v.visitor_id and a.host_id is not distinct from v.host_id and a.kind = 'order'
             and a.created_at > ${mealsSince} and a.created_at >= v.started_at
           order by a.created_at desc
           limit 1
        ) meal on true
       where v.place = ${hostId} and v.seen_at > ${seenSince}
       order by v.visitor_id
    `;
    return rows.map(({ recipeKey, orderedAt, ...visit }) => ({
      ...visit,
      meal: recipeKey && orderedAt ? { recipeKey, orderedAt } : null,
    }));
  }

  async save({ visitorId, hostId, path, startedAt, seenAt, isAway }: VisitRecord): Promise<void> {
    const cafe = placeColumns(hostId);
    await this.db`
      insert into social.visits (visitor_id, host_id, resident_key, path, started_at, seen_at, is_away)
      values (${visitorId}, ${cafe.hostId}, ${cafe.residentKey}, ${this.db.json([...path])}, ${startedAt}, ${seenAt}, ${isAway})
      on conflict (visitor_id) do update
        set host_id = excluded.host_id, resident_key = excluded.resident_key, path = excluded.path,
            started_at = excluded.started_at, seen_at = excluded.seen_at, is_away = excluded.is_away
        where social.visits.started_at <= excluded.started_at
    `;
  }

  async renew(visitorId: string, hostId: string, now: Date, isAway: boolean): Promise<void> {
    await this.db`
      update social.visits set seen_at = ${now}, is_away = ${isAway}
       where visitor_id = ${visitorId} and place = ${hostId} and started_at <= ${now}
    `;
  }

  /** The row stays, last seen in 1970: deleted, a late walk could not tell that they left after it. */
  async end(visitorId: string, hostId: string, now: Date): Promise<void> {
    await this.db`
      update social.visits set started_at = ${now}, seen_at = 'epoch'
       where visitor_id = ${visitorId} and place = ${hostId} and started_at <= ${now}
    `;
  }
}
