import type { AppliedSurfaces, PlacedItem, PlacementCandidate } from "../domain";

export type CafeRecord = {
  playerId: string;
  expansionTier: number;
  floorKey: string;
  wallKey: string;
  doorKey: string;
};

export interface CafeRepository {
  /** Returns false when the player already has a café (keeps createCafe idempotent). */
  insertIfMissing(cafe: CafeRecord, now: Date): Promise<boolean>;
  find(playerId: string): Promise<CafeRecord | null>;
  /** `select ... for update`: serializes every action of one player. */
  lock(playerId: string): Promise<CafeRecord | null>;
  updateTier(playerId: string, tier: number, now: Date): Promise<void>;
  updateSurfaces(playerId: string, surfaces: AppliedSurfaces, now: Date): Promise<void>;
  touch(playerId: string, now: Date): Promise<void>;
}

export interface PlacedItemRepository {
  listByPlayer(playerId: string): Promise<PlacedItem[]>;
  findById(playerId: string, itemId: string): Promise<PlacedItem | null>;
  insertMany(playerId: string, items: readonly PlacementCandidate[], now: Date): Promise<PlacedItem[]>;
  update(playerId: string, item: PlacedItem): Promise<void>;
  delete(playerId: string, itemId: string): Promise<void>;
}

export interface OwnedSurfaceRepository {
  listKeys(playerId: string): Promise<string[]>;
  add(playerId: string, surfaceKeys: readonly string[], now: Date): Promise<void>;
}

export type CafeDeps = {
  cafes: CafeRepository;
  items: PlacedItemRepository;
  surfaces: OwnedSurfaceRepository;
};
