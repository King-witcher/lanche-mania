import { formatCoins } from "@/modules/economy/client";
import { stoveStatusAt, type KitchenErrorCode } from "@/modules/kitchen/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { ensureBeside } from "../neighbors/ensure-beside";
import { ensureOpen } from "../neighbors/ensure-open";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { rewardHelp } from "../neighbors/reward-help";

export type HelpNeighborArgs = { stoveId: string };

const stoveNotFound: KitchenErrorCode = "kitchen.stove_not_found";

/** One help at a neighbor's stove (GDD §12): cleaning a spoiled dish, standing next to it. */
export async function helpNeighbor(
  ctx: NeighborContext,
  { stoveId }: HelpNeighborArgs,
): Promise<void> {
  const { visitor, host, hostUser } = ctx;
  const { now } = visitor;
  await ensureOpen(ctx);
  const stove = (await host.kitchen.getKitchenView(host.playerId)).stoves.find((s) => s.id === stoveId);
  ensure(stove, stoveNotFound);
  ensure(stoveStatusAt(stove, now.getTime()) === "spoiled", SocialError.nothingToHelp);
  await ensureBeside(ctx, stoveId);

  const reward = await rewardHelp(ctx, { kind: "help_clean" });
  await host.kitchen.cleanStove({ playerId: host.playerId, stoveId, now });
  visitor.notices.push(
    `Você limpou um fogão para ${hostUser.displayName}: +${formatCoins(reward.coins)} moedas, +${reward.xp} XP`,
  );
}
