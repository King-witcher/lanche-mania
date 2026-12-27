import type { CurrentUser } from "@/modules/identity";
import type { PlayContext } from "../pipeline/context";

/**
 * A visitor acting at a neighbor's café: both players' module APIs bound to
 * the same transaction, both cafés locked, the host's hall synced to `now`.
 */
export type NeighborContext = {
  visitor: PlayContext;
  host: PlayContext;
  hostUser: CurrentUser;
};

export type NeighborWork = (ctx: NeighborContext) => Promise<void>;
