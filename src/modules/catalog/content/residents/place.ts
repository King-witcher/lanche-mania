import type { ResidentPiece } from "../../resident-types";
import type { FurnitureKey, Rotation } from "../../types";

/** Short ways to write a room by hand. Coordinates are tiles; (0, 0) is the back corner. */

export const at = (key: FurnitureKey, x: number, y: number, rotation: Rotation = 0): ResidentPiece => ({ key, x, y, rotation });

/** The same piece in several tiles. */
export const each = (key: FurnitureKey, spots: readonly (readonly [x: number, y: number])[], rotation: Rotation = 0): ResidentPiece[] =>
  spots.map(([x, y]) => at(key, x, y, rotation));

type TableSet = { table: FurnitureKey; chair: FurnitureKey };

/** A table with a chair on each side along x. */
export const tableForTwo = ({ table, chair }: TableSet, x: number, y: number): ResidentPiece[] => [
  at(table, x, y),
  at(chair, x - 1, y, 90),
  at(chair, x + 1, y, 270),
];

/** So many tables together along x, with chairs all around them. */
export const longTable = ({ table, chair }: TableSet, x: number, y: number, tables: number): ResidentPiece[] => [
  at(chair, x - 1, y, 90),
  at(chair, x + tables, y, 270),
  ...Array.from({ length: tables }, (_, i) => [at(table, x + i, y), at(chair, x + i, y - 1, 0), at(chair, x + i, y + 1, 180)]).flat(),
];

/** A table with chairs all around. */
export const tableForFour = (set: TableSet, x: number, y: number): ResidentPiece[] => [
  ...tableForTwo(set, x, y),
  at(set.chair, x, y - 1, 0),
  at(set.chair, x, y + 1, 180),
];
