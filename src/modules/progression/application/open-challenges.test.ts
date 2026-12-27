import { expect, it } from "vitest";
import { LESSONS } from "@/modules/catalog";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import type { ChallengeRecord, ChallengeRepository } from "./challenge-ports";
import { openChallenges } from "./open-challenges";
import type { ProgressionDeps } from "./ports";

/** Four in the morning in Brasília, when the day turns. No special challenge runs in March. */
const TURN = Date.parse("2027-03-11T04:00:00-03:00");

type Kept = ChallengeRecord & { expired: boolean };

function playerWithChallenges() {
  let kept: Kept[] = [];
  const challenges: Partial<ChallengeRepository> = {
    listOpen: async () => kept.filter(({ expired, claimedAt }) => !expired && !claimedAt),
    latestDeadlines: async (_, since) => kept.filter(({ endsAt }) => endsAt > since).map(({ track, endsAt }) => ({ track, endsAt })),
    listReceived: async () => [],
    listRecent: async (_, track, limit) =>
      kept
        .filter((challenge) => challenge.track === track)
        .reverse()
        .slice(0, limit),
    add: async (_, added) => {
      const records = added.map((challenge, i) => ({
        ...challenge,
        id: String(kept.length + i),
        completedAt: null,
        claimedAt: null,
        expired: false,
      }));
      kept = [...kept, ...records];
    },
    expire: async (_, now) => {
      kept = kept.map((challenge) => (!challenge.completedAt && challenge.endsAt <= now ? { ...challenge, expired: true } : challenge));
    },
  };
  const missions = { list: async () => LESSONS.map(({ key: missionKey }) => ({ missionKey, completedAt: new Date(0) })) };
  const openAt = (ms: number) =>
    openChallenges({ missions, challenges } as unknown as ProgressionDeps, {
      playerId: "ana",
      describePlayer: async () => ({ level: 12, hasNeighbors: true, ownedKeys: [] }),
      now: new Date(ms),
    });
  return {
    openAt,
    ofTrack: (track: string) => kept.filter((challenge) => challenge.track === track),
    finish: (id: string, ms: number) => {
      kept = kept.map((challenge) => (challenge.id === id ? { ...challenge, completedAt: new Date(ms) } : challenge));
    },
  };
}

it("na virada do dia, vence o que não foi feito, guarda o que foi e sorteia outros três; o com prazo continua", async () => {
  const { openAt, ofTrack, finish } = playerWithChallenges();
  await openAt(TURN - 5 * HOUR);
  const yesterday = ofTrack("daily");
  expect(yesterday.map(({ size }) => size)).toEqual(["easy", "medium", "hard"]);
  expect(yesterday.map(({ endsAt }) => endsAt.getTime())).toEqual([TURN, TURN, TURN]);
  expect(ofTrack("timed")).toHaveLength(1);
  finish(yesterday[0].id, TURN - 4 * HOUR);

  // Ainda é o mesmo dia: nada muda.
  await openAt(TURN - MINUTE);
  expect(ofTrack("daily")).toHaveLength(3);

  await openAt(TURN);
  const [done, ...others] = ofTrack("daily");
  expect(done.expired).toBe(false);
  expect(others.map(({ expired }) => expired)).toEqual([true, true, false, false, false]);
  const today = others.slice(2);
  expect(today.map(({ endsAt }) => endsAt.getTime())).toEqual([TURN + DAY, TURN + DAY, TURN + DAY]);
  for (const { key } of today) expect(yesterday.map((challenge) => challenge.key)).not.toContain(key);
  expect(ofTrack("timed")).toHaveLength(1);

  await openAt(TURN);
  expect(ofTrack("daily")).toHaveLength(6);
});
