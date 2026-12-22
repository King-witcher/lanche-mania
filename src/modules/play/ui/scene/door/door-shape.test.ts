import { describe, expect, it } from "vitest";
import { tileToWorld } from "../iso";
import { FRAME, isOnDoor } from "./door-shape";

const door = { x: 0, y: 5 };
/** A point of the left wall, `along` tiles from the back corner and `height` px over the floor. */
const onWall = (along: number, height: number) => {
  const { x, y } = tileToWorld(0, along);
  return { x, y: y - height };
};

describe("isOnDoor", () => {
  it("covers the leaf and the frame, and nothing around them", () => {
    for (const [along, height] of [[5.5, 40], [5.05, 5], [5.95, FRAME.height - 1]]) expect(isOnDoor(onWall(along, height), door)).toBe(true);
    for (const [along, height] of [[4.5, 40], [6.5, 40], [5.5, FRAME.height + 5], [5.5, -5]]) expect(isOnDoor(onWall(along, height), door)).toBe(false);
  });
});
