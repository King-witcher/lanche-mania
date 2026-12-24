import { countSeats, type PlacedItemView } from "@/modules/cafe/client";
import { type Rotation, STARTING_STATE, xpToReachLevel } from "@/modules/catalog";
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
  /** Chairs at the two tables of a new café: up to 8, all of them seats. */
  chairs?: number;
  /** More chairs, away from any table. */
  idleChairs?: number;
  customersPerHour?: number;
  missions?: MissionSetup[];
  isOpen?: boolean;
  pantry?: Pantry;
  /** Still in the missions that teach the game. */
  learning?: boolean;
};

/** Around a table at (0, 0): where each chair stands and faces. */
const SIDES: { x: number; y: number; rotation: Rotation }[] = [
  { x: -1, y: 0, rotation: 90 },
  { x: 1, y: 0, rotation: 270 },
  { x: 0, y: -1, rotation: 0 },
  { x: 0, y: 1, rotation: 180 },
];
const TABLES = [3, 7].map((x) => ({ x, y: 5 }));

function room(chairs: number, idleChairs: number): PlacedItemView[] {
  const spots = TABLES.flatMap((table) => SIDES.map((side) => ({ x: table.x + side.x, y: table.y + side.y, rotation: side.rotation })));
  return [
    { id: "counter-piece", furnitureKey: "balcao_madeira", kind: "counter", x: 3, y: 0, rotation: 0 },
    ...TABLES.map((spot, i) => ({
      id: `table-${i}`,
      furnitureKey: "mesa_quadrada",
      kind: "table" as const,
      ...spot,
      rotation: 0 as const,
    })),
    ...spots.slice(0, chairs).map((spot, i) => ({ id: `chair-${i}`, furnitureKey: "cadeira_madeira", kind: "chair" as const, ...spot })),
    ...Array.from({ length: idleChairs }, (_, i) => ({
      id: `idle-chair-${i}`,
      furnitureKey: "cadeira_madeira",
      kind: "chair" as const,
      x: i,
      y: 9,
      rotation: 0 as const,
    })),
  ];
}

/** A new café with only what the test cares about changed. */
export function snapshotWith({
  stoves = [{}],
  counters = [{}],
  coins = STARTING_STATE.coins,
  level = 1,
  chairs = 4,
  idleChairs = 0,
  customersPerHour = 20,
  missions = [],
  isOpen = true,
  pantry = {},
  learning = true,
}: Setup): GameSnapshot {
  const items = room(chairs, idleChairs);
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
    loyalty: { stamps: 0, canStamp: true, restarted: false, cardRewards: [] },
    xpBoost: { servingsLeft: 0, boughtToday: false },
    cafe: {
      name: null,
      tier: 0,
      size: 10,
      comfortLevel: 0,
      floorKey: STARTING_STATE.floorKey,
      wallKey: STARTING_STATE.wallKey,
      doorKey: STARTING_STATE.doorKey,
      ownedSurfaceKeys: [],
      stored: [],
      items,
      seats: countSeats({ size: 10, items }),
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
      customersPerHour,
    },
    lastSync: {
      customersServed: 0,
      customersMissed: 0,
      customersForgiven: 0,
      coinsEarned: 0,
      xpEarned: 0,
      starsChange: 0,
      closedBecause: null,
      starVisitor: null,
      sales: [],
    },
    notices: [],
    neighbors: [],
    letters: [],
  };
}
