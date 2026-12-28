import { describe, expect, it } from "vitest";
import { canPlace, type PlacedItemView, roomDecor, seating } from "@/modules/cafe/client";
import {
  findComfort,
  findCustomer,
  findExpansion,
  findFurniture,
  findRecipe,
  findSurface,
  maxWaitersForLevel,
  RESIDENTS,
} from "@/modules/catalog";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import { residentDining, residentKitchen } from "./resident-day";
import { residentRoom } from "./resident-room";

const NOW = Date.parse("2026-12-24T12:00:00Z");

describe.each(RESIDENTS.map((resident) => [resident.key, resident] as const))("%s", (_, resident) => {
  const room = residentRoom(resident);

  it("has only what a player of that level can have", () => {
    const pieces = resident.pieces.map(({ key }) => [key, findFurniture(key)?.unlockLevel]);
    const surfaces = [resident.floorKey, resident.wallKey, resident.doorKey].map((key) => [key, findSurface(key)?.unlockLevel]);
    const dishes = resident.menu.map((key) => [key, findRecipe(key)?.unlockLevel]);
    const comfort = resident.comfortLevel > 0 ? [["comfort", findComfort(resident.comfortLevel)?.unlockLevel]] : [];
    const all = [...pieces, ...surfaces, ...dishes, ...comfort, ["room", findExpansion(resident.expansionTier)?.unlockLevel]];
    expect(all.filter(([, level]) => !(Number(level) <= resident.level))).toEqual([]);
  });

  it("fits in the room, and every chair is a seat with a waiter", () => {
    const placed: PlacedItemView[] = [];
    const wrong = room.items.filter((item) => {
      const fits = canPlace({ size: room.size, items: placed }, item).ok;
      placed.push(item);
      return !fits;
    });
    expect(wrong).toEqual([]);
    expect([...seating(room).chairs.values()].filter(({ seat }) => !seat)).toEqual([]);
    expect(room.seats).toBeLessThanOrEqual(maxWaitersForLevel(resident.level) * SEATS_PER_WAITER);
  });

  it("looks like a player, at an address no player can have", () => {
    expect(findCustomer(resident.avatarKey)).toBeDefined();
    expect(resident.key).toContain("-");
  });

  it("always has food on the counters and a dish on every stove", () => {
    for (const nowMs of [NOW, NOW + 7 * 3_600_000, NOW + 90 * 86_400_000]) {
      const { stoves, counters } = residentKitchen(resident, room.items, nowMs);
      expect(counters.every(({ servings }) => servings > 0)).toBe(true);
      expect(stoves.every(({ cookingStartedAt, readyAt }) => cookingStartedAt! <= nowMs && nowMs < readyAt!)).toBe(true);
    }
  });

  it("has customers coming all the time", () => {
    const cafe = { ...room, decor: roomDecor(room, NOW) };
    const servedBy = (nowMs: number) => residentDining(resident, cafe, residentKitchen(resident, room.items, nowMs), nowMs).customersServedTotal;
    expect(servedBy(NOW + 60_000)).toBeGreaterThan(servedBy(NOW));
  });
});

it("gives each resident a lot of their own", () => {
  expect(new Set(RESIDENTS.map(({ address }) => address)).size).toBe(RESIDENTS.length);
});
