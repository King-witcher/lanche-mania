import { describe, expect, it } from "vitest";
import { CITY_LOTS, RESIDENTS } from "@/modules/catalog";
import type { NeighborView } from "../../application/contracts/snapshot";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { planCity } from "../scene/backdrop/city-plan";
import { cafeLots } from "../scene/backdrop/cafe-lots";
import { cityProps, footprintOf, type Prop } from "../scene/backdrop/city-props";
import { cityDuringVisit } from "./city-neighbors";

const neighbor = (id: string, cityLot: number | null): NeighborView => ({
  id,
  username: id,
  displayName: id,
  avatarKey: "teo",
  cafeName: null,
  level: 2,
  favorite: false,
  cityLot,
  isResident: false,
});
const visitTo = (host: NeighborView, neighbors: NeighborView[]) =>
  ({ host, neighbors, visitor: { player: { id: "me" }, level: 5 } }) as unknown as VisitSnapshot;

describe("cityDuringVisit", () => {
  it("puts the visitor's café where the host's was", () => {
    const host = neighbor("ana", 1);
    const city = cityDuringVisit(visitTo(host, [neighbor("bia", 0), host, neighbor("caio", 2)]));
    expect(city.map((n) => [n.id, n.lot])).toEqual([["me", 1], ["bia", 0], ["caio", 2]]);
  });

  it("shows the way home even when the host has no lot in the visitor's city", () => {
    const host = neighbor("zeca", null);
    const everyLot = Array.from({ length: CITY_LOTS }, (_, i) => neighbor(`n${i}`, i));
    const city = cityDuringVisit(visitTo(host, [...everyLot, host]));
    expect(new Set(city.map((n) => n.lot)).size).toBe(CITY_LOTS);
    expect(city.find((n) => n.home)?.lot).toBe(CITY_LOTS - 1);
  });
});

describe("cafeLots", () => {
  const city = planCity(10, 8);
  const lots = cafeLots(city);
  const buildings = (taken: Prop[]) => cityProps(city, taken).filter(({ kind }) => kind === "building");

  it("has a lot for every neighbor in the city and every resident, and none moves when the café grows", () => {
    expect(lots.length).toBeGreaterThanOrEqual(CITY_LOTS + Math.max(...RESIDENTS.map(({ address }) => address)) + 1);
    expect(cafeLots(planCity(20, 18))).toEqual(lots);
    expect(planCity(20, 18).roads).toEqual(city.roads);
  });

  it("never puts a café over another one or over a building that stays", () => {
    const overlap = (a: Prop, b: Prop) => {
      const [sizeA, sizeB] = [footprintOf(a), footprintOf(b)];
      return a.x < b.x + sizeB.width && b.x < a.x + sizeA.width && a.y < b.y + sizeB.depth && b.y < a.y + sizeA.depth;
    };
    const all = [...lots, ...buildings(lots)];
    expect(all.filter((a, i) => all.some((b, j) => i < j && overlap(a, b)))).toEqual([]);
  });

  it("never has two cafés side by side", () => {
    const gap = (a: Prop, b: Prop) => Math.hypot(a.x - b.x, a.y - b.y);
    expect(lots.filter((a, i) => lots.some((b, j) => i < j && gap(a, b) < 8))).toEqual([]);
  });
});
