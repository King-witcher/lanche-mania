import { STYLE_LINES, type Furniture, type FurnitureKind, type StyleLineKey, type Surface, type SurfaceKind } from "@/modules/catalog";
import { requireFurniture } from "./furniture";
import { AVERAGED_KINDS, type RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

const DECOR_KINDS = ["decor", "wall_decor"] as const satisfies readonly FurnitureKind[];
const SURFACE_KINDS = ["floor", "wall", "door"] as const satisfies readonly SurfaceKind[];

/** The decor of a room has this many places, and so do its walls: two rugs alone are not a decorated room. */
const DECOR_PLACES = 4;

/** What one line has in the room. */
type LineFill = {
  line: StyleLineKey;
  /** Kinds it fills besides the decor, where half of the chairs is half a kind. */
  kinds: number;
  /** Its pieces of each decor kind, in the order of DECOR_KINDS. */
  decor: readonly number[];
};

/**
 * Points for pieces of the same line (GDD §6): for each line, the square of how
 * many kinds it fills.
 *
 * It is a fixed total (81, the 9 kinds) times the square of the share of the
 * room in that line. Adding up every line is what makes it fair: a room split
 * in two is worth half of a whole one, in three a third.
 *
 * A chair of another line takes the place of one that matches, so it may cost
 * points. Decor is an extra and never does: the places go to the pieces that
 * give the most points, and the others are left out.
 */
export function matchPoints(room: RoomPieces): number {
  return Math.round(bestTotal(lineFills(room), DECOR_KINDS.map(() => DECOR_PLACES)));
}

/** The line that fills the most of the room; null while there are only plain and loose pieces. */
export function mainLine(room: RoomPieces): StyleLineKey | null {
  const filled = ({ kinds, decor }: LineFill) => kinds + sum(decor.map((count) => Math.min(count / DECOR_PLACES, 1)));
  const fills = lineFills(room);
  return fills.length > 0 ? fills.reduce((best, fill) => (filled(fill) > filled(best) ? fill : best)).line : null;
}

/**
 * What everybody starts with: no points of looks, or free. It belongs to a line
 * but does not match, or a new player would have the bonus without decorating
 * and lose it with the first better chair.
 */
export const isPlainPiece = (piece: Furniture | Surface): boolean =>
  piece.price.amount === 0 || ("decorScore" in piece && piece.decorScore === 0);

/** Lines with something in the room that matches. */
function lineFills(room: RoomPieces): LineFill[] {
  const pieces: (Furniture | Surface)[] = [
    ...room.items.map(({ furnitureKey }) => requireFurniture(furnitureKey)),
    ...[room.floorKey, room.wallKey, room.doorKey].map(requireSurface),
  ];
  const ofKind = (kind: FurnitureKind | SurfaceKind) => pieces.filter((piece) => piece.kind === kind);

  return STYLE_LINES.map(({ key: line }): LineFill => {
    const matching = (kind: FurnitureKind | SurfaceKind) => ofKind(kind).filter((piece) => piece.line === line && !isPlainPiece(piece)).length;
    const shares = [...AVERAGED_KINDS, ...SURFACE_KINDS].map((kind) => matching(kind) / Math.max(1, ofKind(kind).length));
    return { line, kinds: sum(shares), decor: DECOR_KINDS.map(matching) };
  }).filter(({ kinds, decor }) => kinds + sum(decor) > 0);
}

/**
 * The most points these lines can make with the decor places that are free.
 * Squares favor concentrating, so in the best share-out the lines take all they
 * can one after the other; which goes first is what has to be tried.
 */
function bestTotal(fills: readonly LineFill[], free: readonly number[]): number {
  const settled = fills.every(({ decor }) => decor.every((count, i) => count === 0 || free[i] === 0));
  if (settled) return sum(fills.map(({ kinds }) => kinds ** 2));
  const totals = fills.map((fill) => {
    const taken = fill.decor.map((count, i) => Math.min(count, free[i]));
    const others = fills.filter((other) => other !== fill);
    return (fill.kinds + sum(taken) / DECOR_PLACES) ** 2 + bestTotal(others, free.map((places, i) => places - taken[i]));
  });
  return Math.max(...totals);
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
