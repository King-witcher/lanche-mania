import type { CurrentUser } from "../domain/user";
import type { IdentityDeps } from "./ports";

/** Every account: in a home game, every other player is a neighbor (GDD §12). */
export async function listUsers({ users }: Pick<IdentityDeps, "users">): Promise<CurrentUser[]> {
  return users.listAll();
}
