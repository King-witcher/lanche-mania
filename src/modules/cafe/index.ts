import "server-only";
import type { Db } from "@/shared/db";
import { acquireSurface, type AcquireSurfaceInput } from "./application/acquire-surface";
import { addToChest, type AddToChestInput } from "./application/add-to-chest";
import { applySurface, type ApplySurfaceInput } from "./application/apply-surface";
import { createCafe, type CreateCafeInput } from "./application/create-cafe";
import { expandCafe, type ExpandCafeInput } from "./application/expand-cafe";
import { getRoomView } from "./application/get-room-view";
import { improveComfort, type ImproveComfortInput } from "./application/improve-comfort";
import { lockCafe } from "./application/lock-cafe";
import { moveItem, type MoveItemInput } from "./application/move-item";
import { placeItem, type PlaceItemInput } from "./application/place-item";
import { placeStoredItem, type PlaceStoredItemInput } from "./application/place-stored-item";
import type { CafeDeps } from "./application/ports";
import { removeItem, type RemoveItemInput } from "./application/remove-item";
import { renameCafe, type RenameCafeInput } from "./application/rename-cafe";
import { storeItem, type StoreItemInput } from "./application/store-item";
import { swapPieces, type SwapPiecesInput } from "./application/swap-pieces";
import { takeStoredItems, type TakeStoredItemsInput } from "./application/take-stored-items";
import { upgradeStove, type UpgradeStoveInput } from "./application/upgrade-stove";
import { SqlCafeRepository } from "./infrastructure/sql-cafe-repository";
import { SqlOwnedSurfaceRepository } from "./infrastructure/sql-owned-surface-repository";
import { SqlPlacedItemRepository } from "./infrastructure/sql-placed-item-repository";
import { SqlStoredFurnitureRepository } from "./infrastructure/sql-stored-furniture-repository";

/** Server API of the café layout. Pass the open transaction as `db` inside actions. */
export function cafe(db: Db) {
  const deps: CafeDeps = {
    cafes: new SqlCafeRepository(db),
    items: new SqlPlacedItemRepository(db),
    stored: new SqlStoredFurnitureRepository(db),
    surfaces: new SqlOwnedSurfaceRepository(db),
  };
  return {
    hasCafe: (playerId: string) => deps.cafes.exists(playerId),
    createCafe: (input: CreateCafeInput) => createCafe(deps, input),
    lockCafe: (playerId: string) => lockCafe(deps, playerId),
    placeItem: (input: PlaceItemInput) => placeItem(deps, input),
    moveItem: (input: MoveItemInput) => moveItem(deps, input),
    removeItem: (input: RemoveItemInput) => removeItem(deps, input),
    storeItem: (input: StoreItemInput) => storeItem(deps, input),
    placeStoredItem: (input: PlaceStoredItemInput) => placeStoredItem(deps, input),
    addToChest: (input: AddToChestInput) => addToChest(deps, input),
    takeStoredItems: (input: TakeStoredItemsInput) => takeStoredItems(deps, input),
    swapPieces: (input: SwapPiecesInput) => swapPieces(deps, input),
    upgradeStove: (input: UpgradeStoveInput) => upgradeStove(deps, input),
    expand: (input: ExpandCafeInput) => expandCafe(deps, input),
    improveComfort: (input: ImproveComfortInput) => improveComfort(deps, input),
    acquireSurface: (input: AcquireSurfaceInput) => acquireSurface(deps, input),
    applySurface: (input: ApplySurfaceInput) => applySurface(deps, input),
    rename: (input: RenameCafeInput) => renameCafe(deps, input),
    /** Names of the cafés that have one. */
    listNames: (playerIds: readonly string[]) => deps.cafes.listNames(playerIds),
    getRoomView: (playerId: string) => getRoomView(deps, playerId),
  };
}

export type CafeApi = ReturnType<typeof cafe>;
export type { CafeView, PlacedItemView, RoomView } from "./application/views";
export type { CreateCafeInput, CreateCafeResult } from "./application/create-cafe";
export type { PlaceItemInput } from "./application/place-item";
export type { MoveItemInput } from "./application/move-item";
export type { RemoveItemInput } from "./application/remove-item";
export type { StoreItemInput } from "./application/store-item";
export type { PlaceStoredItemInput } from "./application/place-stored-item";
export type { AddToChestInput } from "./application/add-to-chest";
export type { TakeStoredItemsInput } from "./application/take-stored-items";
export type { SwapPiecesInput, SwapPiecesResult } from "./application/swap-pieces";
export type { UpgradeStoveInput, UpgradeStoveResult } from "./application/upgrade-stove";
export type { ExpandCafeInput, ExpandCafeResult } from "./application/expand-cafe";
export type { ImproveComfortInput, ImproveComfortResult } from "./application/improve-comfort";
export type { AcquireSurfaceInput, AcquireSurfaceResult } from "./application/acquire-surface";
export type { RenameCafeInput } from "./application/rename-cafe";
export type { ApplySurfaceInput } from "./application/apply-surface";
