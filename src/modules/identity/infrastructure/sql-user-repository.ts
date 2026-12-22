import postgres from "postgres";
import type { Db } from "@/shared/db";
import { DomainError } from "@/shared/kernel";
import type { CurrentUser } from "../domain/user";
import type { NewUser, UserRepository } from "../application/ports";

const UNIQUE_VIOLATION = "23505";

export class SqlUserRepository implements UserRepository {
  constructor(private readonly db: Db) {}

  async findById(id: string): Promise<CurrentUser | null> {
    const [user] = await this.db<CurrentUser[]>`
      select id, username, display_name from identity.users where id = ${id}
    `;
    return user ?? null;
  }

  async findByUsername(username: string): Promise<CurrentUser | null> {
    const [user] = await this.db<CurrentUser[]>`
      select id, username, display_name from identity.users
      where lower(username) = lower(${username})
    `;
    return user ?? null;
  }

  async listAll(): Promise<CurrentUser[]> {
    return this.db<CurrentUser[]>`
      select id, username, display_name from identity.users
      order by lower(display_name), username
    `;
  }

  async insert({ username, displayName }: NewUser): Promise<CurrentUser> {
    try {
      const [user] = await this.db<CurrentUser[]>`
        insert into identity.users (username, display_name)
        values (${username}, ${displayName})
        returning id, username, display_name
      `;
      return user;
    } catch (error) {
      // Covers the race where two people grab the same name at once.
      if (error instanceof postgres.PostgresError && error.code === UNIQUE_VIOLATION) {
        throw new DomainError("identity.username_taken");
      }
      throw error;
    }
  }
}
