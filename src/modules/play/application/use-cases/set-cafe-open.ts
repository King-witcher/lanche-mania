import type { PlayContext } from "../context";

export type SetCafeOpenArgs = { isOpen: boolean };

/** Opens or closes the café (GDD §6). The kitchen does not stop: what is on the stoves keeps cooking. */
export async function setCafeOpen(ctx: PlayContext, { isOpen }: SetCafeOpenArgs): Promise<void> {
  await ctx.dining.setOpen({ playerId: ctx.playerId, isOpen, now: ctx.now });
}
