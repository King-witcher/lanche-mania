import { vi } from "vitest";
import { STARTING_STATE } from "@/modules/catalog";
import { diningOver, type DiningDeps, type DiningState } from "@/modules/dining";
import { economyOver, type EconomyDeps } from "@/modules/economy";
import { type Counter, kitchenOver, type KitchenDeps } from "@/modules/kitchen";
import { progressionOver, type ChallengeRecord, type MissionRecord, type ProgressionDeps } from "@/modules/progression";
import type { PlayContext } from "./context";

// The modules open the connection pool when they load. Nothing here queries it, and this address makes sure of that.
vi.hoisted(() => {
  process.env.DATABASE_URL = "postgres://nowhere.invalid/tests";
});

type Tally = Awaited<ReturnType<ProgressionDeps["missions"]["listTallies"]>>[number];
type LedgerLine = { currency: "coins" | "premium"; amount: number; reason: string; ref: string | null; balanceAfter: number };

export type StartingPoint = {
  xp?: { xp: number; level: number };
  missions?: MissionRecord[];
  tallies?: Tally[];
  challenges?: ChallengeRecord[];
  boostServings?: number;
  counters?: Counter[];
  dining?: Partial<DiningState>;
  waiters?: number;
  seats?: number;
};

export const PLAYER = "ana";
export const NOW = new Date("2027-03-10T15:00:00Z");

/**
 * For tests: the real rules of `economy`, `progression`, `dining` and `kitchen` over a player kept
 * in memory. The room has no furniture and `modules` replaces any of them. What the player
 * has is in the returned objects, which the actions change.
 */
export function contextInMemory(start: StartingPoint = {}, modules: Record<string, object> = {}) {
  const player = {
    xp: { xp: 0, level: 1, ...start.xp },
    missions: start.missions ?? [],
    tallies: start.tallies ?? [],
    challenges: start.challenges ?? [],
    boost: { servingsLeft: start.boostServings ?? 0, boughtAt: null as Date | null },
    wallet: { coins: 0, premium: 0 },
    ledger: [] as LedgerLine[],
    counters: start.counters ?? [],
    dining: {
      playerId: PLAYER,
      reputation: 0,
      starVisit: { streakMinutes: 0, lastAtMs: null },
      arrivalCarry: 0,
      lastSimulatedAt: NOW,
      customersServedTotal: 0,
      ...start.dining,
    } as DiningState,
    waiters: Array.from({ length: start.waiters ?? 0 }, (_, i) => ({ id: `${i}`, name: `${i}`, hiredAt: NOW })),
  };
  const { floorKey, wallKey, doorKey } = STARTING_STATE;
  const room = { items: [], stored: [], ownedSurfaceKeys: [], floorKey, wallKey, doorKey, size: 10, tier: 0, seats: start.seats ?? 0, comfortLevel: 0 };
  const ctx = {
    playerId: PLAYER,
    now: NOW,
    notices: [],
    cafe: { getRoomView: async () => room },
    kitchen: kitchenOver(kitchenOf(player)),
    dining: diningOver(hallOf(player)),
    economy: economyOver(walletOf(player)),
    progression: progressionOver(progressOf(player)),
    ...modules,
  } as unknown as PlayContext;
  return { ctx, player };
}

type Player = ReturnType<typeof contextInMemory>["player"];

function walletOf(player: Pick<Player, "wallet" | "ledger">): EconomyDeps {
  const credit = ({ currency, amount, reason, ref }: Omit<LedgerLine, "balanceAfter">) => {
    player.wallet[currency] += amount;
    player.ledger.push({ currency, amount, reason, ref, balanceAfter: player.wallet[currency] });
    return player.wallet[currency];
  };
  return {
    wallets: {
      find: async () => ({ ...player.wallet, unseenRefund: 0 }),
      credit: async (change: LedgerLine) => credit(change),
      creditAll: async (_: string, entries: LedgerLine[]) => {
        for (const entry of entries) credit(entry);
        return true;
      },
    },
  } as unknown as EconomyDeps;
}

function kitchenOf(player: Pick<Player, "counters">): KitchenDeps {
  return {
    stoves: { listByPlayer: async () => [] },
    pantries: { find: async () => ({}) },
    counters: {
      listByPlayer: async () => player.counters,
      save: async (_: string, saved: Counter[]) => {
        player.counters = player.counters.map((counter) => saved.find(({ id }) => id === counter.id) ?? counter);
      },
    },
  } as unknown as KitchenDeps;
}

function hallOf(player: Pick<Player, "dining" | "waiters">): DiningDeps {
  return {
    waiters: { listByPlayer: async () => player.waiters },
    states: {
      find: async () => player.dining,
      save: async (state: DiningState) => {
        player.dining = state;
      },
    },
  } as unknown as DiningDeps;
}

function progressOf(player: Pick<Player, "xp" | "missions" | "tallies" | "challenges" | "boost">): ProgressionDeps {
  return {
    progress: {
      find: async () => player.xp,
      save: async (_: string, { xp, level }: Player["xp"]) => {
        player.xp = { xp, level };
      },
    },
    missions: {
      list: async () => player.missions,
      save: async (_: string, saved: MissionRecord[]) => {
        const keys = saved.map(({ missionKey }) => missionKey);
        player.missions = [...player.missions.filter(({ missionKey }) => !keys.includes(missionKey)), ...saved];
      },
      markClaimed: async (_: string, keys: string[], now: Date) => {
        player.missions = player.missions.map((mission) => (keys.includes(mission.missionKey) ? { ...mission, claimedAt: now } : mission));
      },
      listTallies: async () => player.tallies,
      addTallies: async (_: string, added: Tally[]) => {
        for (const { eventType, subject, total } of added) {
          const isSame = (tally: Tally) => tally.eventType === eventType && tally.subject === subject;
          const known = player.tallies.find(isSame)?.total ?? 0;
          player.tallies = [...player.tallies.filter((tally) => !isSame(tally)), { eventType, subject, total: known + total }];
        }
      },
    },
    boosts: {
      find: async () => player.boost,
      saveLeft: async (_: string, servingsLeft: number) => {
        player.boost = { ...player.boost, servingsLeft };
      },
    },
    challenges: {
      listOpen: async () => player.challenges.filter(({ claimedAt }) => !claimedAt),
      findAll: async (_: string, ids: string[]) => player.challenges.filter(({ id }) => ids.includes(id)),
      saveProgress: async (_: string, id: string, state: object, completedAt: Date | null) => {
        player.challenges = player.challenges.map((challenge) =>
          challenge.id === id ? { ...challenge, ...state, completedAt } : challenge,
        );
      },
      markClaimed: async (_: string, ids: string[], now: Date) => {
        player.challenges = player.challenges.map((challenge) =>
          ids.includes(challenge.id) ? { ...challenge, claimedAt: now } : challenge,
        );
      },
    },
  } as unknown as ProgressionDeps;
}
