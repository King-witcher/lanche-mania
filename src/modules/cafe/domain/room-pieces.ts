/** What the looks of a room depend on; positions do not matter. */
export type RoomPieces = {
  /** Square grid: size x size tiles. */
  size: number;
  items: readonly { furnitureKey: string }[];
  floorKey: string;
  wallKey: string;
  doorKey: string;
};
