import { findFurniture, type FurnitureKind, type Rotation } from "@/modules/catalog";
import {
  canPlace,
  footprint,
  ROTATIONS,
  seating,
  type CafeView,
  type Cell,
  type ChairSeat,
  type PlacedItemView,
} from "@/modules/cafe/client";

/** A furniture ghost being positioned: a new purchase or an item being moved. */
export type Placement = {
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  /** null when buying a new item. */
  movingItemId: string | null;
  /** Rotation away from tables: a chair that turned to one goes back to it when it leaves. */
  restRotation?: Rotation;
  /** The player chose the rotation: chairs stop turning to the nearest table by themselves. */
  rotatedByHand?: boolean;
};

export type ScreenMode =
  | { kind: "play" }
  | { kind: "edit"; selectedId: string | null }
  /** `held`: the item is being dragged, so releasing the pointer drops it. */
  | { kind: "place"; placement: Placement; returnTo: "play" | "edit"; held: boolean };

export function nextRotation(rotation: Rotation): Rotation {
  return ROTATIONS[(ROTATIONS.indexOf(rotation) + 1) % ROTATIONS.length];
}

export function movingPlacement(item: PlacedItemView): Placement {
  const { furnitureKey, x, y, rotation, id } = item;
  return { furnitureKey, x, y, rotation, movingItemId: id };
}

/** Client preview only; the server validates the placement again. */
export function placementFits(cafe: CafeView, placement: Placement): boolean {
  const { furnitureKey, x, y, rotation, movingItemId } = placement;
  return canPlace({ size: cafe.size, items: cafe.items }, { furnitureKey, x, y, rotation }, movingItemId ?? undefined).ok;
}

/** Where a new item's ghost starts: the free tile closest to `near` (the middle by default). */
export function initialPlacement(
  cafe: CafeView,
  furnitureKey: string,
  { near, rotation = 0 }: { near?: Cell; rotation?: Rotation } = {},
): Placement {
  const middle = Math.floor(cafe.size / 2);
  const start = near ?? { x: middle, y: middle };
  const base: Placement = { furnitureKey, ...start, rotation, movingItemId: null };
  let best: { placement: Placement; distance: number } | null = null;
  for (let x = 0; x < cafe.size; x++) {
    for (let y = 0; y < cafe.size; y++) {
      const distance = Math.hypot(x - start.x, y - start.y);
      if (best && distance >= best.distance) continue;
      const placement = { ...base, x, y };
      if (placementFits(cafe, placement)) best = { placement, distance };
    }
  }
  return faceTable(cafe, { ...(best?.placement ?? base), restRotation: rotation });
}

/** Moves the ghost; a chair next to a table turns to it, unless the player rotated it by hand. */
export function placementAt(cafe: CafeView, placement: Placement, cell: Cell): Placement {
  if (placement.x === cell.x && placement.y === cell.y) return placement;
  const restRotation = placement.restRotation ?? placement.rotation;
  return faceTable(cafe, { ...placement, x: cell.x, y: cell.y, rotation: restRotation, restRotation });
}

/** Turns the ghost by hand, keeping it inside the walls. */
export function rotatePlacement(cafe: CafeView, placement: Placement): Placement {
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
 * same corner, it pivots around one of the tiles it already covers.
 */
export function rotatedInPlace(cafe: CafeView, item: PlacedItemView): Placement | null {
  const furniture = findFurniture(item.furnitureKey);
  if (!furniture) return null;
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

/**
 * What a placement does to the seats, so the bar can say it before
 * confirming: any piece of furniture may block the waiter's way.
 */
export type SeatPreview = {
  kind: FurnitureKind;
  /** The placed chair's own status; null for other furniture. */
  chair: ChairSeat | null;
  /** Seats gained or lost by every other chair (a table moved away, a passage blocked). */
  othersChange: number;
} | null;

export function seatPreview(cafe: CafeView, placement: Placement): SeatPreview {
  const kind = findFurniture(placement.furnitureKey)?.kind;
  if (!kind) return null;
  const id = ghostId(placement);
  const after = seating({ size: cafe.size, items: itemsWith(cafe, placement) });
  return {
    kind,
    chair: kind === "chair" ? (after.chairs.get(id) ?? null) : null,
    othersChange: seatsExcept(after, id) - seatsExcept(seating(cafe), id),
  };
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
  const { furnitureKey, x, y, rotation, movingItemId } = placement;
  const kind = findFurniture(furnitureKey)?.kind;
  const others = cafe.items.filter((item) => item.id !== movingItemId);
  return kind ? [...others, { id: ghostId(placement), furnitureKey, kind, x, y, rotation }] : others;
}

function faceTable(cafe: CafeView, placement: Placement): Placement {
  if (placement.rotatedByHand || findFurniture(placement.furnitureKey)?.kind !== "chair") return placement;
  if (!placementFits(cafe, placement)) return placement;
  const facesTable = (candidate: Placement) => {
    const chair = seatPreview(cafe, candidate)?.chair;
    return !!chair && (chair.seat || chair.problem === "no_access");
  };
  if (facesTable(placement)) return placement;
  const turned = ROTATIONS.map((rotation) => ({ ...placement, rotation })).find(facesTable);
  return turned ?? placement;
}

const seatsExcept = ({ chairs }: ReturnType<typeof seating>, chairId: string) =>
  [...chairs.values()].filter((chair) => chair.seat && chair.chairId !== chairId).length;
