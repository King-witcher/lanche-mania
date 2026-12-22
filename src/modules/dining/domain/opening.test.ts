import { describe, expect, it } from "vitest";
import { HOUR } from "@/shared/kernel";
import { ALWAYS_OPEN, FIRST_MOVEMENT, movementAt, openOrClose, WARM_UP_MS } from "./opening";

describe("opening", () => {
  it("goes from the usual movement to none, and back little by little", () => {
    expect(movementAt(ALWAYS_OPEN, 5 * HOUR)).toBe(1);

    const closed = openOrClose(ALWAYS_OPEN, false, HOUR);
    expect(movementAt(closed, 9 * HOUR)).toBe(0);

    const reopened = openOrClose(closed, true, 9 * HOUR);
    expect(movementAt(reopened, 9 * HOUR)).toBe(FIRST_MOVEMENT);
    expect(movementAt(reopened, 9 * HOUR + WARM_UP_MS / 2)).toBeCloseTo((1 + FIRST_MOVEMENT) / 2);
    expect(movementAt(reopened, 9 * HOUR + WARM_UP_MS)).toBe(1);
  });

  it("does not start over when an open café is opened again", () => {
    const reopened = openOrClose({ isOpen: false, reopenedAtMs: null }, true, HOUR);
    expect(openOrClose(reopened, true, 2 * HOUR)).toBe(reopened);
  });

  it("starts over each time it closes, however briefly", () => {
    const closedAgain = openOrClose({ isOpen: true, reopenedAtMs: 0 }, false, 5 * HOUR);
    expect(movementAt(openOrClose(closedAgain, true, 5 * HOUR + 1), 5 * HOUR + 1)).toBe(FIRST_MOVEMENT);
  });
});
