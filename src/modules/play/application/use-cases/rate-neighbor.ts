import { NEIGHBOR_RATING_WORTH, ratingXp } from "@/modules/catalog";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import { ensureOpen } from "../neighbors/ensure-open";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { playerLevel } from "../player-level";

/** Five stars for the host's café (GDD §12), from anywhere in it: they lift its reputation, and thank the visitor with XP. */
export async function rateNeighbor(ctx: NeighborContext): Promise<void> {
  const { visitor, host, hostUser } = ctx;
  const { now } = visitor;
  await ensureOpen(ctx);
  await visitor.social.recordRating({ visitorId: visitor.playerId, hostId: host.playerId, now });
  await host.dining.receiveRating({ playerId: host.playerId, worth: NEIGHBOR_RATING_WORTH, now });
  const xp = ratingXp(await playerLevel(visitor));
  await grantXpWithRewards(visitor, xp);
  visitor.notices.push(`Você deu 5 estrelas para a lanchonete de ${hostUser.displayName}: +${xp} XP`);
}
