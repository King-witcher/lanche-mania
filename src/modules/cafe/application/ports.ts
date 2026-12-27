import type { AppliedSurfaces, PlacedItem, PlacementCandidate, StoredFurniture } from "../domain";

export type CafeRecord = {
  playerId: string;
  expansionTier: number;
  /** 0: none bought yet. */
  comfortLevel: number;
  floorKey: string;
  wallKey: string;
  doorKey: string;
  /** null: never named. */
  name: string | null;
};

/** The rest starts empty. */
export type NewCafe = Omit<CafeRecord, "name" | "comfortLevel">;

export interface CafeRepository {
  /** Returns false when the player already has a café (keeps createCafe idempotent). */
  insertIfMissing(cafe: NewCafe, now: Date): Promise<boolean>;
  /** Neither locks nor remembers the answer, so it is safe before the lock. */
  exists(playerId: string): Promise<boolean>;
  find(playerId: string): Promise<CafeRecord | null>;
  /** `select ... for update`: serializes every action of one player. */
  lock(playerId: string): Promise<CafeRecord | null>;
  updateTier(playerId: string, tier: number, now: Date): Promise<void>;
  updateComfort(playerId: string, level: number, now: Date): Promise<void>;
  updateSurfaces(playerId: string, surfaces: AppliedSurfaces, now: Date): Promise<void>;
  updateName(playerId: string, name: string | null, now: Date): Promise<void>;
  /** Only the cafés that have one. */
  listNames(playerIds: readonly string[]): Promise<{ playerId: string; name: string }[]>;
  touch(playerId: string, now: Date): Promise<void>;
}

export interface PlacedItemRepository {
  listByPlayer(playerId: string): Promise<PlacedItem[]>;
  findById(playerId: string, itemId: string): Promise<PlacedItem | null>;
  insertMany(playerId: string, items: readonly PlacementCandidate[], now: Date): Promise<PlacedItem[]>;
  update(playerId: string, item: PlacedItem): Promise<void>;
  /** Turns these into another piece, where they stand. */
  changeFurniture(playerId: string, itemIds: readonly string[], furnitureKey: string): Promise<void>;
  delete(playerId: string, itemId: string): Promise<void>;
}

export interface StoredFurnitureRepository {
  /** Only what the chest really has (quantity > 0). */
  listByPlayer(playerId: string): Promise<StoredFurniture[]>;
  addOne(playerId: string, furnitureKey: string): Promise<void>;
  /** Returns false when there was none to take. */
  takeOne(playerId: string, furnitureKey: string): Promise<boolean>;
  /** Takes several at once. Returns false, taking none, unless the chest has exactly `inChest` of them. */
  takeMany(playerId: string, furnitureKey: string, amount: { count: number; inChest: number }): Promise<boolean>;
}

export interface OwnedSurfaceRepository {
  listKeys(playerId: string): Promise<string[]>;
  add(playerId: string, surfaceKeys: readonly string[], now: Date): Promise<void>;
}

export type CafeDeps = {
  cafes: CafeRepository;
  items: PlacedItemRepository;
  stored: StoredFurnitureRepository;
  surfaces: OwnedSurfaceRepository;
};
