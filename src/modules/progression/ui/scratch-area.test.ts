import { describe, expect, it } from "vitest";
import { isOpen, type Point, scratchedCells } from "./scratch-area";

const size = { width: 90, height: 50 };

function scratch(points: Point[]): Set<number> {
  return new Set(points.flatMap((to, i) => scratchedCells(points[Math.max(0, i - 1)], to, size)));
}

describe("scratching", () => {
  it("does not open with a tap or a single stroke", () => {
    expect(isOpen(scratch([{ x: 45, y: 25 }]))).toBe(false);
    expect(
      isOpen(
        scratch([
          { x: 0, y: 25 },
          { x: 90, y: 25 },
        ]),
      ),
    ).toBe(false);
  });

  it("opens with a quick zigzag", () => {
    expect(
      isOpen(
        scratch([
          { x: 5, y: 10 },
          { x: 85, y: 15 },
          { x: 5, y: 30 },
          { x: 85, y: 42 },
        ]),
      ),
    ).toBe(true);
  });
});
