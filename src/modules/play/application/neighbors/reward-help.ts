import type { HelpReward } from "@/modules/catalog";
import { grantXpWithRewards } from "../effects/grant-xp-with-rewards";
import { playerLevel } from "../lookups/player-level";
import type { NeighborContext } from "./neighbor-context";

/** Counts one mess cleaned against the visitor's limit at this café and pays them for it. */
export async function rewardHelp({ visitor, host }: NeighborContext, messSlot: number): Promise<HelpReward> {
  const { playerId, now } = visitor;
  const reward = await visitor.social.recordHelp({ visitorId: playerId, hostId: host.playerId, visitorLevel: await playerLevel(visitor), messSlot, now });
  await visitor.economy.credit({ playerId, currency: "coins", amount: reward.coins, reason: "neighbor_help", ref: "help_mess", now });
  await grantXpWithRewards(visitor, reward.xp, [{ type: "neighbor_helped" }]);
  return reward;
}
