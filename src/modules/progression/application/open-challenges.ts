import { SPECIAL_CHALLENGES, TIMED_BREAK_DAYS } from "@/modules/catalog";
import { addMs, DAY } from "@/shared/kernel";
import type { ChallengePlayer } from "../domain/challenges/challenge-goals";
import { startingState } from "../domain/challenges/challenge-progress";
import { drawDaily, drawTimed, specialFor } from "../domain/challenges/draw-challenges";
import { seededRandom } from "../domain/challenges/random";
import { gameDay, startOfDayIn } from "../domain/game-day";
import { finishedLessons } from "../domain/mission-path";
import type { NewChallenge } from "./challenge-ports";
import type { ProgressionDeps } from "./ports";

export type OpenChallengesInput = {
  playerId: string;
  /** Asked for only when there is something to draw: most calls have nothing to do. */
  describePlayer: () => Promise<ChallengePlayer>;
  now: Date;
};

/** How many of the latest ones the next draw stays away from: two days of challenges, a month or so of timed goals. */
const DAILY_MEMORY = 6;
const TIMED_MEMORY = 5;

/**
 * Closes the challenges whose deadline passed and gives the player the ones of
 * now. Call it after the hall caught up and its events were recorded: what sold while the
 * player was away still counts for the challenges they left open, and new ones
 * start from zero with the player there to see them. Needs the café lock.
 */
export async function openChallenges(
  { missions, challenges }: Pick<ProgressionDeps, "missions" | "challenges">,
  { playerId, describePlayer, now }: OpenChallengesInput,
): Promise<void> {
  const open = await challenges.listOpen(playerId);
  if (open.some(({ completedAt, endsAt }) => !completedAt && endsAt <= now)) await challenges.expire(playerId, now);

  const running = SPECIAL_CHALLENGES.filter(
    ({ startsAt, endsAt }) => Date.parse(startsAt) <= now.getTime() && now.getTime() < Date.parse(endsAt),
  );
  const [latest, received] = await Promise.all([
    // Older deadlines change nothing: the break after a timed goal is the longest wait.
    challenges.latestDeadlines(playerId, addMs(now, -TIMED_BREAK_DAYS * DAY)),
    challenges.listReceived(playerId, running.map(({ key }) => key)),
  ]);
  const wantsTimed = !latest.some(({ track }) => track === "timed");
  const wantsDaily = !latest.some(({ track, endsAt }) => track === "daily" && endsAt > now);
  const launched = running.filter(({ key }) => !received.includes(key));
  if (!wantsDaily && !wantsTimed && launched.length === 0) return;
  if (!finishedLessons(await missions.list(playerId))) return;

  const player = await describePlayer();
  const random = (what: string) => seededRandom(`${playerId}:${what}:${gameDay(now)}`);
  const opened: NewChallenge[] = [];

  if (wantsDaily) {
    const recent = await challenges.listRecent(playerId, "daily", DAILY_MEMORY);
    const endsAt = startOfDayIn(1, now);
    opened.push(...drawDaily(player, recent, random("daily")).map((c) => ({ ...c, track: "daily" as const, endsAt })));
  }
  if (wantsTimed) {
    const recent = await challenges.listRecent(playerId, "timed", TIMED_MEMORY);
    const drawn = drawTimed(player, recent, random("timed"));
    // Whole days: what is left of today comes on top.
    if (drawn) opened.push({ ...drawn.challenge, track: "timed", endsAt: startOfDayIn(drawn.days + 1, now) });
  }
  for (const special of launched) {
    const challenge = specialFor(special, player, random(special.key));
    if (challenge) opened.push({ ...challenge, track: "special", endsAt: new Date(special.endsAt) });
  }
  const started = opened.map((c) => ({ ...c, ...startingState(c.goal, player.ownedKeys) }));
  await challenges.add(playerId, started, now);
}
