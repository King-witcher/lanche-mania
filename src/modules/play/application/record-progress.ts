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
 * Feeds events to the missions, re-evaluates fact goals and opens the next
 * missions. Call it with no events after anything that changes level or café size.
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
  // Many may finish at once after a night away: one notice, not a pile of them.
  const [key, ...others] = completedMissionKeys;
  if (others.length > 0) ctx.notices.push(`${completedMissionKeys.length} missões concluídas!`);
  else if (key) ctx.notices.push(`Missão concluída: ${findMission(key)?.title ?? key}`);
}
