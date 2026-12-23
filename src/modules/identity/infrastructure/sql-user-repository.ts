import postgres from "postgres";
import type { Db } from "@/shared/db";
import { DomainError } from "@/shared/kernel";
import type { CurrentUser } from "../domain/user";
import { avatarOf } from "../domain/avatar";
import type { NewUser, Profile, UserRepository } from "../application/ports";

const UNIQUE_VIOLATION = "23505";

type UserRow = Omit<CurrentUser, "avatarKey"> & { avatarKey: string | null };

const toUser = ({ avatarKey, ...user }: UserRow): CurrentUser => ({ ...user, avatarKey: avatarOf(avatarKey, user.id) });

export class SqlUserRepository implements UserRepository {
  constructor(private readonly db: Db) {}

  async findById(id: string): Promise<CurrentUser | null> {
    const [user] = await this.db<UserRow[]>`
      select id, username, display_name, avatar_key from identity.users where id = ${id}
    `;
    return user ? toUser(user) : null;
  }

  async findByUsername(username: string): Promise<CurrentUser | null> {
    const [user] = await this.db<UserRow[]>`
      select id, username, display_name, avatar_key from identity.users
      where lower(username) = lower(${username})
    `;
    return user ? toUser(user) : null;
  }

  async listAll(): Promise<CurrentUser[]> {
    const users = await this.db<UserRow[]>`
      select id, username, display_name, avatar_key from identity.users
      order by lower(display_name), username
    `;
    return users.map(toUser);
  }

  async listByIds(ids: readonly string[]): Promise<CurrentUser[]> {
    if (ids.length === 0) return [];
    const users = await this.db<UserRow[]>`
      select id, username, display_name, avatar_key from identity.users
      where id = any(${ids as string[]}::uuid[])
    `;
    return users.map(toUser);
  }

  async findBotByUsername(username: string): Promise<CurrentUser | null> {
    const [user] = await this.db<UserRow[]>`
      select id, username, display_name, avatar_key from identity.users
      where lower(username) = lower(${username}) and is_bot
    `;
    return user ? toUser(user) : null;
  }

  async updateProfile(id: string, { displayName, avatarKey }: Profile): Promise<void> {
    await this.db`
      update identity.users set display_name = ${displayName}, avatar_key = ${avatarKey}
      where id = ${id}
    `;
  }

  async insert(user: NewUser): Promise<CurrentUser> {
    return this.insertUser(user, false);
  }

  async insertBot(user: NewUser): Promise<CurrentUser> {
    return this.insertUser(user, true);
  }

  private async insertUser({ username, displayName }: NewUser, isBot: boolean): Promise<CurrentUser> {
    try {
      const [user] = await this.db<UserRow[]>`
        insert into identity.users (username, display_name, is_bot)
        values (${username}, ${displayName}, ${isBot})
        returning id, username, display_name, avatar_key
      `;
      return toUser(user);
    } catch (error) {
      // Covers the race where two people grab the same name at once.
      if (error instanceof postgres.PostgresError && error.code === UNIQUE_VIOLATION) {
        throw new DomainError("identity.username_taken");
      }
      throw error;
    }
  }
}
