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

  async findBotByUsername(username: string): Promise<CurrentUser | null> {
    const [user] = await this.db<CurrentUser[]>`
      select id, username, display_name from identity.users
      where lower(username) = lower(${username}) and is_bot
    `;
    return user ?? null;
  }

  async insert(user: NewUser): Promise<CurrentUser> {
    return this.insertUser(user, false);
  }

  async insertBot(user: NewUser): Promise<CurrentUser> {
    return this.insertUser(user, true);
  }

  private async insertUser({ username, displayName }: NewUser, isBot: boolean): Promise<CurrentUser> {
    try {
      const [user] = await this.db<CurrentUser[]>`
        insert into identity.users (username, display_name, is_bot)
        values (${username}, ${displayName}, ${isBot})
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
