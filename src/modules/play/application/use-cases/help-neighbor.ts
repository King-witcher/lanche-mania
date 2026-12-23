import { formatCoins } from "@/modules/economy/client";
import { stoveStatusAt, type KitchenErrorCode, type StoveStatus } from "@/modules/kitchen/client";
import { SocialError, type HelpKind } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { playerLevel } from "../player-level";
import { stoveLevelOf } from "../stove-level";

export type HelpNeighborArgs = { stoveId: string };

const stoveNotFound: KitchenErrorCode = "kitchen.stove_not_found";

/** One help at a neighbor's stove (GDD §12): a prep step or cleaning a spoiled dish. */
export async function helpNeighbor(
  { visitor, host, hostUser }: NeighborContext,
  { stoveId }: HelpNeighborArgs,
): Promise<void> {
  const { now } = visitor;
  const stove = (await host.kitchen.getKitchenView(host.playerId)).stoves.find((s) => s.id === stoveId);
  ensure(stove, stoveNotFound);
  const kind = helpKindFor(stoveStatusAt(stove, now.getTime()));
  ensure(kind, SocialError.nothingToHelp);

  const reward = await visitor.social.recordHelp({
    visitorId: visitor.playerId,
    hostId: host.playerId,
    visitorLevel: await playerLevel(visitor),
    kind,
    now,
  });
  if (kind === "help_prep") {
    const stoveLevel = await stoveLevelOf(host, stoveId);
    await host.kitchen.completePrepStep({ playerId: host.playerId, stoveId, stoveLevel, now });
  } else {
    await host.kitchen.cleanStove({ playerId: host.playerId, stoveId, now });
  }

  await visitor.economy.credit({
    playerId: visitor.playerId,
    currency: "coins",
    amount: reward.coins,
    reason: "neighbor_help",
    ref: kind,
    now,
  });
  await grantXpWithRewards(visitor, reward.xp, [{ type: "neighbor_helped" }]);
  const what = kind === "help_prep" ? "adiantou um preparo" : "limpou um fogão";
  visitor.notices.push(
    `Você ${what} para ${hostUser.displayName}: +${formatCoins(reward.coins)} moedas, +${reward.xp} XP`,
  );
}

function helpKindFor(status: StoveStatus): HelpKind | null {
  if (status === "preparing") return "help_prep";
  if (status === "spoiled") return "help_clean";
  return null;
}
