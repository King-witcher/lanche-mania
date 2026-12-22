import type { Db } from "@/shared/db";
import type { PasswordCredentialRepository } from "../application/ports";

export class SqlPasswordCredentialRepository implements PasswordCredentialRepository {
  constructor(private readonly db: Db) {}

  async findHashByUserId(userId: string): Promise<string | null> {
    const [row] = await this.db<{ passwordHash: string }[]>`
      select password_hash from identity.password_credentials where user_id = ${userId}
    `;
    return row?.passwordHash ?? null;
  }

  async save(userId: string, passwordHash: string, now: Date): Promise<void> {
    await this.db`
      insert into identity.password_credentials (user_id, password_hash, updated_at)
      values (${userId}, ${passwordHash}, ${now})
      on conflict (user_id) do update
        set password_hash = excluded.password_hash, updated_at = excluded.updated_at
    `;
  }
}
