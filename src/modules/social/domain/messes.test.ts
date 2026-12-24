import { describe, expect, it } from "vitest";
import { MAX_MESSES, MESS_EVERY_MS } from "@/modules/catalog";
import { addMs } from "@/shared/kernel";
import { type Mess, type MessSpots, messesAt } from "./messes";

const now = new Date("2026-01-01T12:00:00Z");
const NONE: ReadonlySet<number> = new Set();
const floor = Array.from({ length: 100 }, (_, i) => ({ x: i % 10, y: Math.floor(i / 10) }));
const room: MessSpots = { floor, tableIds: Array.from({ length: 12 }, (_, i) => `table-${i}`) };
const spotOf = (mess: Mess) => (mess.on === "table" ? mess.tableId : `${mess.cell.x},${mess.cell.y}`);

describe("messesAt", () => {
  it("fills a room that nobody cleans, on the floor and on tables, never two in one spot", () => {
    for (let slot = 0; slot < 50; slot++) {
      const messes = messesAt("ana", room, NONE, addMs(now, slot * MESS_EVERY_MS));
      expect(messes).toHaveLength(MAX_MESSES);
      expect(new Set(messes.map(spotOf)).size).toBe(MAX_MESSES);
      expect(new Set(messes.map(({ on }) => on))).toEqual(new Set(["floor", "table"]));
    }
  });

  it("brings one more after a while and leaves the others where they were", () => {
    const before = messesAt("ana", room, NONE, now);
    const after = messesAt("ana", room, NONE, addMs(now, MESS_EVERY_MS));
    expect(after.slice(0, -1)).toEqual(before.slice(1));
  });

  it("does not bring back what was cleaned, nor moves the rest", () => {
    const [first, ...rest] = messesAt("ana", room, NONE, now);
    expect(messesAt("ana", room, new Set([first.slot]), now)).toEqual(rest);
  });

  it("moves only the mess that lost its spot to furniture", () => {
    const before = messesAt("ana", room, NONE, now);
    const covered = before.find((mess) => mess.on === "floor")!;
    const tighter = { ...room, floor: floor.filter(({ x, y }) => `${x},${y}` !== spotOf(covered)) };
    const after = messesAt("ana", tighter, NONE, now);
    expect(after.filter((mess, i) => spotOf(mess) !== spotOf(before[i])).map(({ slot }) => slot)).toEqual([covered.slot]);
  });

  it("goes to the floor when there are no tables, and nowhere in a full room", () => {
    expect(messesAt("ana", { floor, tableIds: [] }, NONE, now).map(({ on }) => on)).toEqual(Array(MAX_MESSES).fill("floor"));
    expect(messesAt("ana", { floor: [], tableIds: [] }, NONE, now)).toEqual([]);
  });
});
