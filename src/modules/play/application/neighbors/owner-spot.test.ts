import { expect, it } from "vitest";
import { blockedCells, cellKey } from "@/modules/cafe/client";
import { RESIDENTS } from "@/modules/catalog";
import { residentRoom } from "../residents/resident-views";
import { floorOf } from "./floor-in-sight";
import { ownerSpot } from "./owner-spot";

it.each(RESIDENTS.map((resident) => [resident.key, residentRoom(resident)] as const))(
  "the owner of %s stands on free floor",
  (key, room) => {
    const spot = ownerSpot(room, key)!;
    expect(floorOf(room)).toContainEqual(spot);
    expect(blockedCells(room.items).has(cellKey(spot))).toBe(false);
  },
);

it("has nowhere to stand in a room full of furniture", () => {
  const items = Array.from({ length: 16 }, (_, i) => ({
    id: String(i),
    furnitureKey: "vaso_planta",
    kind: "decor" as const,
    x: i % 4,
    y: Math.floor(i / 4),
    rotation: 0 as const,
  }));
  expect(ownerSpot({ size: 4, items }, "ana")).toBeNull();
});
