/**
 * Client-safe API of the café module: pure layout rules for the scene and
 * the layout editor (to preview placements), view types and pt-BR messages.
 * The server re-validates everything.
 */
export {
  FACING,
  ROTATIONS,
  WALL_ROTATIONS,
  canPlace,
  countSeats,
  decorScore,
  doorCell,
  footprint,
  isInside,
  isRotation,
  isWallPiece,
  occupiedCells,
  onOtherWall,
  seating,
} from "./domain";
export type { ChairSeat, Seating, SeatProblem } from "./domain";
export type { Cell, Footprint, Layout, PlacedItem, PlacementCandidate, PlacementCheck, StoredFurniture } from "./domain";
export type { CafeView, PlacedItemView } from "./application/views";
export { messages } from "./ui/messages";
