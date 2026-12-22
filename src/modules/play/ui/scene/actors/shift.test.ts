import { describe, expect, it } from "vitest";
import { Door } from "../door/door";
import type { Cell } from "../iso";
import { Shift, type ShiftRoom } from "./shift";
import { Walker } from "./walker";

const ROOM: ShiftRoom = { door: { x: 0, y: 5 }, inside: { x: 1, y: 5 }, pathTo: (cell: Cell) => [cell] };
const STEP_MS = 50;

function staff(count: number, startsWorking: boolean) {
  const door = new Door();
  const waiters = Array.from({ length: count }, (_, turn) => {
    const sprite = { alpha: 1 };
    const walker = new Walker(startsWorking ? { x: 4.5, y: 2.5 + turn } : { x: -0.5, y: 5.5 });
    return { sprite, walker, shift: new Shift(sprite, walker, door, turn, startsWorking) };
  });
  const run = (ms: number, needed: boolean, room: ShiftRoom = ROOM) => {
    for (let t = 0; t < ms; t += STEP_MS) {
      door.step(STEP_MS);
      for (const { walker, shift } of waiters) {
        walker.step(STEP_MS);
        shift.step(STEP_MS, needed, room);
      }
    }
  };
  return { door, waiters, run };
}

describe("waiters' shift", () => {
  it("sends everybody home through the door, which closes behind them", () => {
    const { door, waiters, run } = staff(8, true);
    run(30_000, false);
    for (const { sprite, shift } of waiters) {
      expect(shift.isInside).toBe(false);
      expect(sprite.alpha).toBe(0);
    }
    expect(door.openness).toBe(0);
  });

  it("brings them back to work when the café opens", () => {
    const { waiters, run } = staff(8, false);
    run(5_000, false);
    expect(waiters.every(({ sprite, shift }) => sprite.alpha === 0 && !shift.isInside)).toBe(true);
    run(30_000, true);
    expect(waiters.every(({ sprite, shift }) => sprite.alpha === 1 && shift.isWorking)).toBe(true);
  });

  it("leaves by the new door when the room grows on their way out", () => {
    const grown: ShiftRoom = { ...ROOM, door: { x: 0, y: 7 }, inside: { x: 1, y: 7 } };
    for (let ms = STEP_MS; ms < 6_000; ms += 250) {
      const { waiters, run } = staff(1, true);
      const [{ walker, shift }] = waiters;
      run(ms, false);
      const wasInside = shift.isInside;
      shift.doorMoved();
      while (shift.isInside) run(STEP_MS, false, grown);
      if (wasInside) expect(Math.floor(walker.pos.y)).toBe(7);
    }
  });

  it("ends well however soon the player changes their mind", () => {
    for (let ms = STEP_MS; ms < 12_000; ms += 250) {
      const { door, waiters, run } = staff(3, true);
      run(ms, false);
      run(30_000, true);
      expect(waiters.every(({ sprite, shift }) => sprite.alpha === 1 && shift.isWorking)).toBe(true);
      run(ms, false);
      run(ms, true);
      run(30_000, false);
      expect(waiters.some(({ shift }) => shift.isInside)).toBe(false);
      expect(door.openness).toBe(0);
    }
  });
});
