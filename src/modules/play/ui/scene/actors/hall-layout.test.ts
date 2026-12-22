import { describe, expect, it } from "vitest";
import { plateSpot } from "./hall-layout";

const table = { x: 5, y: 5 };
const spotFor = (x: number, y: number) => plateSpot({ chair: { x, y }, table, tableHeight: 32 });

describe("plateSpot", () => {
  it("puts each plate on its own side of a shared table", () => {
    const spots = [spotFor(4, 5), spotFor(6, 5), spotFor(5, 4), spotFor(5, 6)];
    for (const [i, a] of spots.entries()) {
      for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(9);
    }
  });

  it("draws the plate closer to the viewer in front", () => {
    expect(spotFor(5, 6).zIndex).toBeGreaterThan(spotFor(5, 4).zIndex);
    expect(spotFor(6, 5).y).toBeGreaterThan(spotFor(4, 5).y);
  });
});
