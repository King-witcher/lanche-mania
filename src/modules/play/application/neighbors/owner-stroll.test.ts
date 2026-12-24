import { describe, expect, it } from "vitest";
import { blockedCells, cellKey } from "@/modules/cafe/client";
import { RESIDENTS } from "@/modules/catalog";
import { arrivesAt, destinationOf } from "@/modules/social/client";
import { residentRoom } from "../residents/resident-views";
import { OWNER_STAYS_MS, ownerStroll } from "./owner-stroll";

const NOW = Date.parse("2026-12-24T12:00:00Z");
const turns = Array.from({ length: 200 }, (_, i) => NOW + i * OWNER_STAYS_MS);

describe.each(RESIDENTS.map((resident) => [resident.key, residentRoom(resident)] as const))("the owner of %s", (key, room) => {
  const strolls = turns.map((nowMs) => ownerStroll(room, key, nowMs)!);

  it("starts each walk where the last one ended, and gets there before the next", () => {
    for (const [i, stroll] of strolls.entries()) {
      if (i > 0) expect(stroll.path[0]).toEqual(destinationOf(strolls[i - 1]));
      expect(stroll.startedAt).toBeLessThanOrEqual(turns[i]);
      expect(arrivesAt(stroll)).toBeLessThanOrEqual(stroll.startedAt + OWNER_STAYS_MS);
    }
  });

  it("goes around the room without stepping on furniture", () => {
    const blocked = blockedCells(room.items);
    expect(strolls.flatMap(({ path }) => path).filter((cell) => cell.x < 0 || blocked.has(cellKey(cell)))).toEqual([]);
    expect(new Set(strolls.map((stroll) => cellKey(destinationOf(stroll)))).size).toBeGreaterThan(5);
  });
});

it("has nowhere to stand in a room full of furniture", () => {
  const items = Array.from({ length: 16 }, (_, i) => ({
    id: String(i),
    furnitureKey: "vaso_planta",
    kind: "decor" as const,
    x: i % 4,
    y: Math.floor(i / 4),
    rotation: 0 as const,
  }));
  expect(ownerStroll({ size: 4, items }, "ana", NOW)).toBeNull();
});
