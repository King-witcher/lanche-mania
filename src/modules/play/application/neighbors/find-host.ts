import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../pipeline/context";

/** The player whose café `visitor` wants to see: somebody else, who has opened the game at least once. */
export async function findHost(visitor: PlayContext, hostUsername: string): Promise<CurrentUser> {
  const host = await visitor.identity.findUserByUsername(hostUsername);
  ensure(host, SocialError.neighborNotFound);
  ensure(host.id !== visitor.playerId, SocialError.ownCafe);
  const [progress] = await visitor.progression.listLevels([host.id]);
  ensure(progress, SocialError.neighborNotFound);
  return host;
}
