import { formatCoins } from "@/modules/economy/client";
import { stoveStatusAt, type KitchenErrorCode } from "@/modules/kitchen/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { playerLevel } from "../player-level";

export type HelpNeighborArgs = { stoveId: string };

const stoveNotFound: KitchenErrorCode = "kitchen.stove_not_found";

/** One help at a neighbor's stove (GDD §12): cleaning a spoiled dish. */
export async function helpNeighbor(
  { visitor, host, hostUser }: NeighborContext,
  { stoveId }: HelpNeighborArgs,
): Promise<void> {
  const { now } = visitor;
  const stove = (await host.kitchen.getKitchenView(host.playerId)).stoves.find((s) => s.id === stoveId);
  ensure(stove, stoveNotFound);
  ensure(stoveStatusAt(stove, now.getTime()) === "spoiled", SocialError.nothingToHelp);

  const reward = await visitor.social.recordHelp({
    visitorId: visitor.playerId,
    hostId: host.playerId,
    visitorLevel: await playerLevel(visitor),
    now,
  });
  await host.kitchen.cleanStove({ playerId: host.playerId, stoveId, now });

  await visitor.economy.credit({
    playerId: visitor.playerId,
    currency: "coins",
    amount: reward.coins,
    reason: "neighbor_help",
    ref: "help_clean",
    now,
  });
  await grantXpWithRewards(visitor, reward.xp, [{ type: "neighbor_helped" }]);
  visitor.notices.push(
    `Você limpou um fogão para ${hostUser.displayName}: +${formatCoins(reward.coins)} moedas, +${reward.xp} XP`,
  );
}
