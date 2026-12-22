import { describe, expect, it } from "vitest";
import { tileToWorld } from "./iso";
import { isOnWalls, snapToWall } from "./snap-wall";

const above = ({ x, y }: { x: number; y: number }, height: number) => ({ x, y: y - height });

describe("snapToWall", () => {
  it("centers the piece under the pointer, at any height of either wall", () => {
    expect(snapToWall(above(tileToWorld(4.5, 0), 60), 1, 10)).toEqual({ x: 4, y: 0, rotation: 0 });
    expect(snapToWall(above(tileToWorld(0, 4.5), 20), 1, 10)).toEqual({ x: 0, y: 4, rotation: 90 });
    expect(snapToWall(above(tileToWorld(5, 0), 60), 2, 10)).toEqual({ x: 4, y: 0, rotation: 0 });
  });

  it("stays inside the ends of the wall", () => {
    expect(snapToWall(tileToWorld(11, 0), 2, 10)).toEqual({ x: 8, y: 0, rotation: 0 });
    expect(snapToWall(tileToWorld(0, 0.2), 2, 10)).toEqual({ x: 0, y: 0, rotation: 90 });
  });

  it("keeps the point it was grabbed by", () => {
    expect(snapToWall(above(tileToWorld(5.8, 0), 50), 2, 10, 0.8)).toEqual({ x: 4, y: 0, rotation: 0 });
  });
});

describe("isOnWalls", () => {
  it("covers the walls and a little around them, not the sky nor the street", () => {
    expect(isOnWalls(above(tileToWorld(3, 0), 90), 10, 96)).toBe(true);
    expect(isOnWalls(above(tileToWorld(3, 0), 300), 10, 96)).toBe(false);
    expect(isOnWalls(above(tileToWorld(14, 0), 50), 10, 96)).toBe(false);
  });
});
