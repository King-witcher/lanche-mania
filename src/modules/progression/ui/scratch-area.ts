export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

const CELLS_PER_SIDE = 6;
const CELLS = CELLS_PER_SIDE ** 2;
/** Nobody has to clean the corners. */
const ENOUGH = 0.65;

/** Half the width of the coin that scratches: a few strokes open a place of any size. */
export const coinRadius = ({ width, height }: Size): number => Math.max(8, Math.min(width, height) * 0.16);

/** The cells of the foil a stroke passes over, to add to the ones already gone. */
export function scratchedCells(from: Point, to: Point, size: Size): number[] {
  const radius = coinRadius(size);
  return Array.from({ length: CELLS }, (_, cell) => cell).filter((cell) => {
    const center = {
      x: (((cell % CELLS_PER_SIDE) + 0.5) / CELLS_PER_SIDE) * size.width,
      y: ((Math.floor(cell / CELLS_PER_SIDE) + 0.5) / CELLS_PER_SIDE) * size.height,
    };
    return distanceToStroke(center, from, to) <= radius;
  });
}

export const isOpen = (gone: ReadonlySet<number>): boolean => gone.size >= CELLS * ENOUGH;

function distanceToStroke(point: Point, from: Point, to: Point): number {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length2 = dx * dx + dy * dy;
  const along = length2 === 0 ? 0 : Math.min(1, Math.max(0, ((point.x - from.x) * dx + (point.y - from.y) * dy) / length2));
  return Math.hypot(point.x - from.x - along * dx, point.y - from.y - along * dy);
}
