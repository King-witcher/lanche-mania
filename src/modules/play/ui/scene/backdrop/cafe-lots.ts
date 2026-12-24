import { SIDEWALK, shrink, type City, type Rect } from "./city-plan";
import { footprintOf, lotBuildings, type Prop } from "./city-props";

/**
 * A place for a neighbor's café, in the block at this `column` and `row` from
 * the player's: instead of one of its buildings, by number, or on its lawn, by
 * the tiles from the block's far corner.
 */
type Address = { column: number; row: number } & ({ building: number } | { lawn: { x: number; y: number }; mirrored?: boolean });

/**
 * The players' (`CITY_LOTS`), closest first. All around the café, never two in
 * a row, so there are always ordinary buildings between them; the square in
 * front stays free.
 */
const PLAYERS: readonly Address[] = [
  { column: -1, row: 0, building: 1 },
  { column: 0, row: -1, building: 5 },
  { column: 1, row: 0, lawn: { x: 1, y: 4 } },
  { column: -1, row: -1, building: 2 },
  { column: 1, row: 1, lawn: { x: 1, y: 1 } },
  { column: -1, row: 0, building: 3 },
  { column: 0, row: -1, building: 3 },
  { column: 1, row: 0, building: 4 },
];

/** The residents', by `Resident.address`: the far ends of the city. New ones go at the end. */
const RESIDENTS: readonly Address[] = [
  { column: 0, row: -2, building: 3 },
  { column: 2, row: 0, building: 4 },
  { column: -2, row: 0, building: 0 },
  { column: 1, row: 1, building: 3 },
  { column: -1, row: 0, lawn: { x: 1, y: 1 } },
  { column: 0, row: 2, building: 0 },
  { column: -1, row: -1, building: 0 },
  { column: 1, row: 0, building: 2 },
];

/** Where neighbors' cafés may stand, by `NeighborView.cityLot`. What nobody took stays as it is. */
export function cafeLots(city: City): Prop[] {
  return [...PLAYERS, ...RESIDENTS].flatMap((address) => {
    const block = city.blocks.find(({ column, row }) => column === address.column && row === address.row);
    if (!block) return [];
    const lot = shrink(block.area, SIDEWALK);
    if ("building" in address) return lotBuildings(lot)[address.building] ?? [];
    const { lawn, mirrored = false } = address;
    return { kind: "building", x: lot.x.from + lawn.x, y: lot.y.from + lawn.y, variant: 0, mirrored };
  });
}

/** The paving around a café, so that one on a lawn does not stand on the grass. */
export function yardOf(lot: Prop): Rect {
  const { width, depth } = footprintOf(lot);
  return { x: { from: lot.x - 1, to: lot.x + width + 1 }, y: { from: lot.y - 1, to: lot.y + depth + 1 } };
}
