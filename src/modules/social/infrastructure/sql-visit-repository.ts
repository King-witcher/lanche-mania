import type { Db } from "@/shared/db";
import type { VisitRecord, VisitRepository } from "../application/ports";

export class SqlVisitRepository implements VisitRepository {
  constructor(private readonly db: Db) {}

  async find(visitorId: string): Promise<VisitRecord | null> {
    const [visit] = await this.db<VisitRecord[]>`
      select visitor_id, host_id, path, started_at, seen_at from social.visits
       where visitor_id = ${visitorId}
    `;
    return visit ?? null;
  }

  async listByHost(hostId: string, since: Date): Promise<VisitRecord[]> {
    return this.db<VisitRecord[]>`
      select visitor_id, host_id, path, started_at, seen_at from social.visits
       where host_id = ${hostId} and seen_at > ${since}
       order by visitor_id
    `;
  }

  async save({ visitorId, hostId, path, startedAt, seenAt }: VisitRecord): Promise<void> {
    await this.db`
      insert into social.visits (visitor_id, host_id, path, started_at, seen_at)
      values (${visitorId}, ${hostId}, ${this.db.json([...path])}, ${startedAt}, ${seenAt})
      on conflict (visitor_id) do update
        set host_id = excluded.host_id, path = excluded.path,
            started_at = excluded.started_at, seen_at = excluded.seen_at
        where social.visits.started_at <= excluded.started_at
    `;
  }

  async renew(visitorId: string, hostId: string, now: Date): Promise<void> {
    await this.db`
      update social.visits set seen_at = ${now}
       where visitor_id = ${visitorId} and host_id = ${hostId} and started_at <= ${now}
    `;
  }

  /** The row stays, last seen in 1970: deleted, a late walk could not tell that they left after it. */
  async end(visitorId: string, hostId: string, now: Date): Promise<void> {
    await this.db`
      update social.visits set started_at = ${now}, seen_at = 'epoch'
       where visitor_id = ${visitorId} and host_id = ${hostId} and started_at <= ${now}
    `;
  }
}
