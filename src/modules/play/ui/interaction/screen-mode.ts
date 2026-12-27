import { findFurniture, type Rotation } from "@/modules/catalog";
import {
  canPlace,
  footprint,
  isWallPiece,
  onOtherWall,
  replacedBy,
  ROTATIONS,
  seating,
  WALL_ROTATIONS,
  type CafeView,
  type Cell,
  type ChairSeat,
  type PlacedItem,
  type PlacedItemView,
} from "@/modules/cafe/client";
import type { TryOn } from "../try-on/try-on";

/** A furniture ghost being positioned: a new purchase, a piece from the chest or an item being moved. */
export type Placement = {
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  /** null when the item is not in the room yet. */
  movingItemId: string | null;
  /** It is not a purchase: the player already owns it. */
  fromChest?: boolean;
  /** Rotation away from tables: a chair that turned to one goes back to it when it leaves. */
  restRotation?: Rotation;
  /** The player chose the rotation: chairs stop turning to the nearest table by themselves. */
  rotatedByHand?: boolean;
  /** The room takes no more of these: it only fits in the place of another. */
  onlyReplacing?: boolean;
};

/** What was just bought, and where: enough to buy another one next to it. */
export type Bought = Pick<Placement, "furnitureKey" | "x" | "y" | "rotation">;

type PlayMode = { kind: "play" };
/** `bought`: the hand is empty after a purchase, and the bar offers another one. */
type EditMode = { kind: "edit"; selectedId: string | null; bought?: Bought };

export type ScreenMode =
  | PlayMode
  /** Still playing, with something from the pantry in hand: a click uses it on a counter or stove. */
  | { kind: "use"; supplyKey: string }
  | EditMode
  /** `held`: the item is being dragged, so releasing the pointer drops it. */
  | { kind: "place"; placement: Placement; returnTo: "play" | "edit"; held: boolean }
  /** The room is only to look at, with something new in it that is not the player's yet. */
  | { kind: "try-on"; tryOn: TryOn; before: PlayMode | EditMode };

/** One step out: placing or trying on → where it started; selected → nothing selected; editing or using a supply → playing. */
export function stepBack(mode: ScreenMode): ScreenMode {
  if (mode.kind === "try-on") return mode.before;
  if (mode.kind === "place" && mode.returnTo === "edit") return { kind: "edit", selectedId: mode.placement.movingItemId };
  if (mode.kind === "edit" && mode.selectedId) return { kind: "edit", selectedId: null };
  return { kind: "play" };
}

export function nextRotation(rotation: Rotation): Rotation {
  return ROTATIONS[(ROTATIONS.indexOf(rotation) + 1) % ROTATIONS.length];
}

export function movingPlacement(item: PlacedItemView): Placement {
  const { furnitureKey, x, y, rotation, id } = item;
  return { furnitureKey, x, y, rotation, movingItemId: id };
}

/**
 * The chair or table under a new one, which goes to the chest when it is dropped
 * there. Always read from the room: a piece just bought changes id when the server answers.
 */
export const replacedIn = (cafe: CafeView, placement: Placement): PlacedItem | undefined =>
  placement.movingItemId ? undefined : replacedBy(cafe, placement);

/** The piece that will not be where it is once this one is placed. */
export const leavingId = (cafe: CafeView, placement: Placement): string | null => placement.movingItemId ?? replacedIn(cafe, placement)?.id ?? null;

/** Client preview only; the server validates the placement again. */
export function placementFits(cafe: CafeView, placement: Placement): boolean {
  const { furnitureKey, x, y, rotation, onlyReplacing } = placement;
  if (onlyReplacing && !replacedIn(cafe, placement)) return false;
  return canPlace({ size: cafe.size, items: cafe.items }, { furnitureKey, x, y, rotation }, leavingId(cafe, placement) ?? undefined).ok;
}

export type NewPlacementOptions = { near?: Cell; rotation?: Rotation; fromChest?: boolean; onlyReplacing?: boolean };

/** Where a new item's ghost starts: the free tile (or stretch of wall) closest to `near` (the middle by default). */
export function initialPlacement(
  cafe: CafeView,
  furnitureKey: string,
  { near, rotation = 0, fromChest = false, onlyReplacing = false }: NewPlacementOptions = {},
): Placement {
  const middle = Math.floor(cafe.size / 2);
  const start = near ?? { x: middle, y: middle };
  const base: Placement = { furnitureKey, ...start, rotation, movingItemId: null, fromChest, onlyReplacing };
  if (onlyReplacing) return onClosestReplaced(cafe, { ...base, restRotation: rotation }, start);
  // On a tie, the next copy stays on the wall of the last one.
  const walls = rotation === 90 ? [...WALL_ROTATIONS].reverse() : WALL_ROTATIONS;
  if (isWallPiece(furnitureKey)) return closestFit(cafe, base, start, walls) ?? { ...base, y: 0, rotation: 0 };
  return faceTable(cafe, { ...(closestFit(cafe, base, start, [rotation]) ?? base), restRotation: rotation });
}

/** In a full room, the ghost starts on the closest piece it can take the place of. */
function onClosestReplaced(cafe: CafeView, piece: Placement, to: Cell): Placement {
  const [closest] = cafe.items
    .filter(({ x, y }) => replacedBy(cafe, { ...piece, x, y }))
    .sort((a, b) => Math.hypot(a.x - to.x, a.y - to.y) - Math.hypot(b.x - to.x, b.y - to.y));
  return closest ? onReplaced(piece, closest) : piece;
}

/** Turned like the piece it takes the place of, which is already facing its table. */
const onReplaced = (piece: Placement, { x, y, rotation }: PlacedItem): Placement => ({ ...piece, x, y, rotation });

/** The placement in one of these rotations that fits closest to a tile. */
function closestFit(cafe: CafeView, piece: Placement, to: Cell, rotations: readonly Rotation[]): Placement | null {
  let best: { placement: Placement; distance: number } | null = null;
  for (const rotation of rotations) {
    for (let x = 0; x < cafe.size; x++) {
      for (let y = 0; y < cafe.size; y++) {
        const distance = Math.hypot(x - to.x, y - to.y);
        if (best && distance >= best.distance) continue;
        const placement = { ...piece, x, y, rotation };
        if (placementFits(cafe, placement)) best = { placement, distance };
      }
    }
  }
  return best?.placement ?? null;
}

/**
 * Moves the ghost; a chair next to a table turns to it, unless the player rotated it by hand.
 * `wall`: the rotation of the wall under the pointer, for pieces that hang.
 */
export function placementAt(cafe: CafeView, placement: Placement, cell: Cell, wall?: Rotation): Placement {
  if (placement.x === cell.x && placement.y === cell.y && (wall ?? placement.rotation) === placement.rotation) return placement;
  if (wall !== undefined) return { ...placement, x: cell.x, y: cell.y, rotation: wall };
  const restRotation = placement.restRotation ?? placement.rotation;
  const replaced = replacedIn(cafe, { ...placement, ...cell });
  if (replaced) return onReplaced({ ...placement, restRotation }, replaced);
  return faceTable(cafe, { ...placement, x: cell.x, y: cell.y, rotation: restRotation, restRotation });
}

/** Turns the ghost by hand, keeping it inside the walls; a wall piece goes to the other wall. */
export function rotatePlacement(cafe: CafeView, placement: Placement): Placement {
  if (isWallPiece(placement.furnitureKey)) return onOtherWall(placement);
  const furniture = findFurniture(placement.furnitureKey);
  const rotation = nextRotation(placement.rotation);
  if (!furniture) return placement;
  const { width, depth } = footprint(furniture, rotation);
  return {
    ...placement,
    rotation,
    restRotation: rotation,
    x: Math.min(placement.x, cafe.size - width),
    y: Math.min(placement.y, cafe.size - depth),
    rotatedByHand: true,
  };
}

/**
 * A placed item after a quarter turn. When a long piece does not fit from the
 * same corner, it pivots around one of the tiles it already covers. A wall
 * piece goes to the other wall, as close as it can to the same distance.
 */
export function rotatedInPlace(cafe: CafeView, item: PlacedItemView): Placement | null {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
  if (isWallPiece(item.furnitureKey)) {
    const across = onOtherWall(movingPlacement(item));
    return closestFit(cafe, across, across, [across.rotation]);
  }
  const rotation = nextRotation(item.rotation);
  const before = footprint(furniture, item.rotation);
  const after = footprint(furniture, rotation);
  for (let dx = 0; dx < before.width; dx++) {
    for (let dy = 0; dy < before.depth; dy++) {
      for (let backX = 0; backX < after.width; backX++) {
        for (let backY = 0; backY < after.depth; backY++) {
          const turned = { ...movingPlacement(item), rotation, x: item.x + dx - backX, y: item.y + dy - backY };
          if (placementFits(cafe, turned)) return turned;
        }
      }
    }
  }
  return null;
}

/** Whether a chair would count as a seat where the ghost is, and why not; null for other furniture. */
export function chairSeat(cafe: CafeView, placement: Placement): ChairSeat | null {
  return seating({ size: cafe.size, items: itemsWith(cafe, placement) }).chairs.get(ghostId(placement)) ?? null;
}

/** A chair's tile and whether it counts as a seat, painted on the floor while editing. */
export type SeatMark = Cell & { isSeat: boolean };

/** Every chair as it would be with the ghost dropped where it is (when it fits there). */
export function seatMarks(cafe: CafeView, placement: Placement | null): SeatMark[] {
  const others = cafe.items.filter((item) => item.id !== placement?.movingItemId);
  const items = placement && placementFits(cafe, placement) ? itemsWith(cafe, placement) : others;
  const { chairs } = seating({ size: cafe.size, items });
  return items.flatMap((item) => {
    const chair = chairs.get(item.id);
    return chair ? [{ x: item.x, y: item.y, isSeat: chair.seat }] : [];
  });
}

const GHOST_ID = "__placement__";
const ghostId = (placement: Placement) => placement.movingItemId ?? GHOST_ID;

function itemsWith(cafe: CafeView, placement: Placement): PlacedItemView[] {
  const { furnitureKey, x, y, rotation } = placement;
  const kind = findFurniture(furnitureKey)?.kind;
  const leaving = leavingId(cafe, placement);
  const others = cafe.items.filter((item) => item.id !== leaving);
  return kind ? [...others, { id: ghostId(placement), furnitureKey, kind, x, y, rotation }] : others;
}

function faceTable(cafe: CafeView, placement: Placement): Placement {
  if (placement.rotatedByHand || findFurniture(placement.furnitureKey)?.kind !== "chair") return placement;
  if (!placementFits(cafe, placement)) return placement;
  const facesTable = (candidate: Placement) => {
    const chair = chairSeat(cafe, candidate);
    return !!chair && (chair.seat || chair.problem === "no_access");
  };
  if (facesTable(placement)) return placement;
  const turned = ROTATIONS.map((rotation) => ({ ...placement, rotation })).find(facesTable);
  return turned ?? placement;
}
