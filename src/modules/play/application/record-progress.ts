import { findMission } from "@/modules/catalog";
import type { ProgressEvent, WorldFacts } from "@/modules/progression";
import type { PlayContext } from "./context";
import { playerLevel } from "./player-level";

/** Facts goals ("reach level N", "expand to tier T") look at the current world. */
export async function currentWorldFacts(ctx: PlayContext): Promise<WorldFacts> {
  const level = await playerLevel(ctx);
  const { tier } = await ctx.cafe.getCafeView(ctx.playerId);
  return { level, expansionTier: tier };
}

/**
 * Feeds events to the missions and re-evaluates fact goals. Call it with no
 * events after anything that changes level or café size.
 */
export async function recordProgress(
  ctx: PlayContext,
  events: readonly ProgressEvent[] = [],
): Promise<void> {
  const facts = await currentWorldFacts(ctx);
  const { completedMissionKeys } = await ctx.progression.recordEvents({
    playerId: ctx.playerId,
    events,
    facts,
    now: ctx.now,
  });
  for (const key of completedMissionKeys) {
    ctx.notices.push(`Missão concluída: ${findMission(key)?.title ?? key}`);
  }
}
