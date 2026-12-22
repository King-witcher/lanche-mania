import type { Db } from "@/shared/db";
import type { SessionRepository, StoredSession } from "../application/ports";

export class SqlSessionRepository implements SessionRepository {
  constructor(private readonly db: Db) {}

  async findById(id: string): Promise<StoredSession | null> {
    const [session] = await this.db<StoredSession[]>`
      select id, user_id, expires_at from identity.sessions where id = ${id}
    `;
    return session ?? null;
  }

  async insert({ id, userId, expiresAt }: StoredSession, now: Date): Promise<void> {
    await this.db`
      insert into identity.sessions (id, user_id, created_at, expires_at, last_seen_at)
      values (${id}, ${userId}, ${now}, ${expiresAt}, ${now})
    `;
  }

  async touch(id: string, expiresAt: Date, now: Date): Promise<void> {
    await this.db`
      update identity.sessions set expires_at = ${expiresAt}, last_seen_at = ${now}
      where id = ${id}
    `;
  }

  async delete(id: string): Promise<void> {
    await this.db`delete from identity.sessions where id = ${id}`;
  }
}
