import { expect, it } from "vitest";
import { snapToGrid } from "./snap";

it("centers the piece under the pointer", () => {
  expect(snapToGrid({ x: 3.9, y: 2.1 }, { width: 1, depth: 1 }, 10)).toEqual({ x: 3, y: 2 });
  expect(snapToGrid({ x: 4, y: 2.5 }, { width: 2, depth: 1 }, 10)).toEqual({ x: 3, y: 2 });
});

it("stays inside the walls", () => {
  expect(snapToGrid({ x: 10.5, y: -1 }, { width: 2, depth: 1 }, 10)).toEqual({ x: 8, y: 0 });
});

it("does not jump when grabbed far from its center", () => {
  const offset = { x: -1.2, y: -1.2 };
  expect(snapToGrid({ x: 4.3, y: 4.3 }, { width: 1, depth: 1 }, 10, offset)).toEqual({ x: 5, y: 5 });
});
