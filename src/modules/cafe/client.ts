/**
 * Client-safe API of the café module: pure layout rules for the scene and
 * the layout editor (to preview placements), view types and pt-BR messages.
 * The server re-validates everything.
 */
export {
  FACING,
  ROTATIONS,
  WALL_ROTATIONS,
  CAFE_NAME_MAX_LENGTH,
  blockedCells,
  canPlace,
  cellKey,
  cellsAround,
  completeSets,
  countSeats,
  DECOR_GROUPS,
  DECOR_POINTS,
  decorGroupOf,
  decorWorth,
  doorCell,
  entranceCells,
  EVENT_POINTS,
  footprint,
  isInside,
  isRoomFullOf,
  isRotation,
  isWallPiece,
  occupiedCells,
  onOtherWall,
  orthogonalNeighbors,
  ownsSurface,
  ownsSurfaceInSomeColor,
  reachableCells,
  replacedBy,
  roomDecor,
  roomLimitOf,
  seating,
  seatSpots,
  shortestPath,
  sitPath,
  streetCell,
  surfacePriceFor,
  walkPath,
} from "./domain";
export type { WalkableRoom } from "./domain";
export type { ChairSeat, DecorCount, DecorGroup, DecorWorth, RoomDecor, RoomPieces, Seating, SeatProblem, SeatSpot } from "./domain";
export type { Cell, Footprint, Layout, PlacedItem, PlacementCandidate, PlacementCheck, StoredFurniture } from "./domain";
export type { CafeView, PlacedItemView, RoomView } from "./application/views";
export { messages } from "./ui/messages";
