import { STARTING_STATE, xpToReachLevel, type FurnitureKind } from "@/modules/catalog";
import { NO_STAR_VISIT } from "@/modules/dining/client";
import type { CounterView, Pantry, StoveView } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/snapshot";

export const NOW = 1_800_000_000_000;

export type MissionSetup = { key: string; progress: number; target: number; completed?: boolean };

export type Setup = {
  stoves?: Partial<StoveView>[];
  counters?: Partial<CounterView>[];
  coins?: number;
  level?: number;
  /** Chairs next to the two tables of a new café. */
  chairs?: number;
  missions?: MissionSetup[];
  isOpen?: boolean;
  pantry?: Pantry;
  /** Still in the missions that teach the game. */
  learning?: boolean;
};

/** A new café with only what the test cares about changed. */
export function snapshotWith({
  stoves = [{}],
  counters = [{}],
  coins = 500,
  level = 1,
  chairs = 4,
  missions = [],
  isOpen = true,
  pantry = {},
  learning = true,
}: Setup): GameSnapshot {
  const furniture = (kind: FurnitureKind, furnitureKey: string, count: number) =>
    Array.from({ length: count }, (_, i) => ({ id: `${kind}-${i}`, furnitureKey, kind, x: i, y: 0, rotation: 0 as const }));
  return {
    serverNow: NOW,
    player: { id: "p", username: "p", displayName: "P", avatarKey: "teo", cafeName: null },
    wallet: { coins, premium: 0 },
    progress: {
      xp: xpToReachLevel(level),
      level,
      xpForCurrentLevel: xpToReachLevel(level),
      xpForNextLevel: xpToReachLevel(level + 1),
      missions: missions.map((m) => ({ completed: false, claimed: false, ...m })),
      learning,
      servedRecipeKeys: [],
    },
    challenges: [],
    loyalty: { stamps: 0, canStamp: true },
    xpBoost: { servingsLeft: 0, boughtToday: false },
    cafe: {
      name: null,
      tier: 0,
      size: 10,
      floorKey: STARTING_STATE.floorKey,
      wallKey: STARTING_STATE.wallKey,
      doorKey: STARTING_STATE.doorKey,
      ownedSurfaceKeys: [],
      stored: [],
      items: [...furniture("table", "mesa_quadrada", 2), ...furniture("chair", "cadeira_madeira", chairs)],
      seats: chairs,
      decorScore: 0,
    },
    kitchen: {
      stoves: stoves.map((stove, i) => ({
        id: `stove-${i}`,
        recipeKey: null,
        cookingStartedAt: null,
        readyAt: null,
        spoilsAt: null,
        potionKey: null,
        ...stove,
      })),
      counters: counters.map((counter, i) => ({
        id: `counter-${i}`,
        recipeKey: null,
        servings: 0,
        pricePerServing: 0,
        filledAt: null,
        seasoningKey: null,
        seasonedServings: 0,
        ...counter,
      })),
    },
    pantry,
    dining: {
      opening: { isOpen, reopenedAtMs: null, closesWhenEmpty: false },
      reputation: 50,
      starVisit: NO_STAR_VISIT,
      waiters: [{ id: "w", name: "W" }],
      customersServedTotal: 0,
      customersMissedTotal: 0,
      lastSimulatedAt: NOW,
      customersPerHour: 20,
    },
    lastSync: { customersServed: 0, customersMissed: 0, coinsEarned: 0, xpEarned: 0, starsChange: 0, closedBecause: null, starVisitor: null, sales: [] },
    notices: [],
    neighbors: [],
  };
}
