/**
 * Client-safe API of the café module: pure layout rules for the scene and
 * the layout editor (to preview placements), view types and pt-BR messages.
 * The server re-validates everything.
 */
export {
  FACING,
  ROTATIONS,
  WALL_ROTATIONS,
  AVERAGED_KINDS,
  EQUAL_DECOR_LIMIT,
  equalLimitAt,
  CAFE_NAME_MAX_LENGTH,
  blockedCells,
  canPlace,
  cellKey,
  cellsAround,
  completeSets,
  countSeats,
  decorScore,
  doorCell,
  doorstepCell,
  entranceCells,
  footprint,
  isInside,
  isRotation,
  isWallPiece,
  isOnStreet,
  occupiedCells,
  onOtherWall,
  orthogonalNeighbors,
  ownsSurface,
  ownsSurfaceInSomeColor,
  reachableCells,
  seating,
  seatSpots,
  shortestPath,
  sitPath,
  streetCell,
  surfacePriceFor,
  walkPath,
} from "./domain";
export type { WalkableRoom } from "./domain";
export type { ChairSeat, RoomPieces, Seating, SeatProblem, SeatSpot } from "./domain";
export type { Cell, Footprint, Layout, PlacedItem, PlacementCandidate, PlacementCheck, StoredFurniture } from "./domain";
export type { CafeView, PlacedItemView, RoomView } from "./application/views";
export { messages } from "./ui/messages";
