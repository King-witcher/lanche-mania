import type { PlayContext } from "../context";
import { recordProgress } from "../record-progress";

export type ScheduleClosingArgs = { closesWhenEmpty: boolean };

/** Sets the café to close by itself when the counters run out of food, or cancels it (GDD §6). The first time is a mission. */
export async function scheduleClosing(ctx: PlayContext, { closesWhenEmpty }: ScheduleClosingArgs): Promise<void> {
  const isScheduled = await ctx.dining.scheduleClosing({ playerId: ctx.playerId, closesWhenEmpty, now: ctx.now });
  if (isScheduled) await recordProgress(ctx, [{ type: "closing_scheduled", count: 1 }]);
}
