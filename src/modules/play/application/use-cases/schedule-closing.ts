import type { PlayContext } from "../context";

export type ScheduleClosingArgs = { closesWhenEmpty: boolean };

/** Sets the café to close by itself when the counters run out of food, or cancels it (GDD §6). */
export async function scheduleClosing(ctx: PlayContext, { closesWhenEmpty }: ScheduleClosingArgs): Promise<void> {
  await ctx.dining.scheduleClosing({ playerId: ctx.playerId, closesWhenEmpty, now: ctx.now });
}
