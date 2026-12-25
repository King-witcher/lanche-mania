import { describe, expect, it } from "vitest";
import type { PlacementCandidate } from "./types";
import { blockedCells, cellsBeside, entranceCells, reachableCells, sitPath, streetCell, walkPath } from "./walking";

const at = (furnitureKey: string, x: number, y: number): PlacementCandidate => ({ furnitureKey, x, y, rotation: 0 });
const room = (...items: PlacementCandidate[]) => ({ size: 10, blocked: blockedCells(items) });
/** The door of a 10×10 room is at (0, 8). */
const wallOfPlants = (x: number) => Array.from({ length: 10 }, (_, y) => at("vaso_planta", x, y));

describe("walkPath", () => {
  it("comes in from the street only through the door, one tile at a time", () => {
    const path = walkPath(room(), streetCell(10), [{ x: 0, y: 5 }])!;
    expect(path[0]).toEqual(streetCell(10));
    expect(path.at(-1)).toEqual({ x: 0, y: 5 });
    expect(path.filter(({ x }) => x <= 0).slice(0, 4).map(({ y }) => y)).toEqual([8, 8, 8, 8]);
    for (let i = 1; i < path.length; i++) expect(Math.abs(path[i].x - path[i - 1].x) + Math.abs(path[i].y - path[i - 1].y)).toBe(1);
  });

  it("goes back out to the street, even with furniture on the door's tile", () => {
    const path = walkPath(room(at("vaso_planta", 0, 8)), { x: 1, y: 8 }, [streetCell(10)])!;
    expect(path.slice(0, 3)).toEqual([{ x: 1, y: 8 }, { x: 0, y: 8 }, { x: -1, y: 8 }]);
    expect(path.at(-1)).toEqual(streetCell(10));
  });

  it("goes to the closest side of a piece, never over furniture", () => {
    const counter = at("balcao_madeira", 5, 5);
    const crowded = room(counter, at("vaso_planta", 4, 5));
    const beside = cellsBeside(crowded, counter);
    expect(beside).not.toContainEqual({ x: 4, y: 5 });
    const path = walkPath(crowded, { x: 0, y: 5 }, beside)!;
    expect(path.slice(1).some(({ x, y }) => crowded.blocked.has(`${x},${y}`))).toBe(false);
    expect(beside).toContainEqual(path.at(-1));
  });

  it("has no way through a room cut in two, nor onto furniture", () => {
    const split = room(...wallOfPlants(4));
    expect(walkPath(split, { x: 1, y: 1 }, [{ x: 8, y: 1 }])).toBeNull();
    expect(walkPath(split, { x: 1, y: 1 }, [{ x: 4, y: 1 }])).toBeNull();
  });

  it("lets out whoever had furniture placed on top of them", () => {
    expect(walkPath(room(at("vaso_planta", 3, 3)), { x: 3, y: 3 }, [{ x: 3, y: 4 }])).toHaveLength(2);
  });
});

describe("reachableCells", () => {
  it("is the floor on this side of what closes the way, without the street", () => {
    const cells = reachableCells(room(...wallOfPlants(4)));
    expect(cells).toHaveLength(40);
    expect(cells.every(({ x }) => x >= 0 && x < 4)).toBe(true);
  });
});

describe("entranceCells", () => {
  it("is the door's own tile when there is no room past it", () => {
    expect(entranceCells(room())).toContainEqual({ x: 1, y: 8 });
    expect(entranceCells(room(...wallOfPlants(1), ...wallOfPlants(2)))).toEqual([{ x: 0, y: 8 }]);
  });
});

describe("sitPath", () => {
  it("ends on the chair, never passing over another one, and gets up from it", () => {
    const chairs = room(at("cadeira_madeira", 4, 5), at("cadeira_madeira", 3, 5));
    const path = sitPath(chairs, { x: 1, y: 5 }, [{ x: 4, y: 5 }])!;
    expect(path.at(-1)).toEqual({ x: 4, y: 5 });
    expect(path).not.toContainEqual({ x: 3, y: 5 });
    expect(walkPath(chairs, { x: 4, y: 5 }, [{ x: 1, y: 5 }])).not.toBeNull();
  });

  it("goes to the closest chair, and stays in the one they are in", () => {
    const options = [{ x: 4, y: 5 }, { x: 8, y: 5 }];
    const chairs = room(at("cadeira_madeira", 4, 5), at("cadeira_madeira", 8, 5));
    expect(sitPath(chairs, { x: 9, y: 5 }, options)).toEqual([{ x: 9, y: 5 }, { x: 8, y: 5 }]);
    expect(sitPath(chairs, { x: 4, y: 5 }, options)).toEqual([{ x: 4, y: 5 }]);
  });

  it("has no way to a chair closed in by furniture", () => {
    const closedIn = [at("cadeira_madeira", 5, 5), at("vaso_planta", 4, 5), at("vaso_planta", 6, 5), at("vaso_planta", 5, 4), at("vaso_planta", 5, 6)];
    expect(sitPath(room(...closedIn), { x: 1, y: 1 }, [{ x: 5, y: 5 }])).toBeNull();
  });
});
