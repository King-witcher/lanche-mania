import type { Db } from "@/shared/db";
import type { OpenSession, SessionRepository, StoredSession } from "../application/ports";
import { toUser, type UserRow } from "./user-row";

export class SqlSessionRepository implements SessionRepository {
  constructor(private readonly db: Db) {}

  async findWithUser(id: string): Promise<OpenSession | null> {
    const [row] = await this.db<(UserRow & { expiresAt: Date })[]>`
      select s.expires_at, u.id, u.username, u.display_name, u.avatar_key
        from identity.sessions s
        join identity.users u on u.id = s.user_id
       where s.id = ${id}
    `;
    if (!row) return null;
    const { expiresAt, ...user } = row;
    return { user: toUser(user), expiresAt };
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
