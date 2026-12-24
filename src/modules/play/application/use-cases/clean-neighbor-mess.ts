import { CLEAN_MESS_WORTH } from "@/modules/catalog";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { ensureAt } from "../neighbors/ensure-at";
import { ensureBeside } from "../neighbors/ensure-beside";
import { ensureOpen } from "../neighbors/ensure-open";
import { listMesses } from "../neighbors/list-messes";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { rewardHelp } from "../neighbors/reward-help";

export type CleanNeighborMessArgs = { slot: number };

/**
 * One help at a neighbor's room (GDD §12): cleaning a mess, standing on its tile
 * or next to its table. The tidier room lifts the host's reputation a little.
 * No notice: it is done many times in a row, and the scene shows what it gave.
 */
export async function cleanNeighborMess(ctx: NeighborContext, { slot }: CleanNeighborMessArgs): Promise<void> {
  const { host } = ctx;
  await ensureOpen(ctx);
  const mess = (await listMesses(host)).find((candidate) => candidate.slot === slot);
  ensure(mess, SocialError.messGone);
  if (mess.on === "table") await ensureBeside(ctx, mess.tableId);
  else await ensureAt(ctx, mess.cell);

  await rewardHelp(ctx, { kind: "help_mess", messSlot: slot });
  await host.dining.receiveRating({ playerId: host.playerId, worth: CLEAN_MESS_WORTH, now: host.now });
}
