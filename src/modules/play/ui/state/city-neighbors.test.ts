import { describe, expect, it } from "vitest";
import { CITY_LOTS } from "@/modules/catalog";
import type { NeighborView } from "../../application/snapshot";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { planCity } from "../scene/backdrop/city-plan";
import { cityProps } from "../scene/backdrop/city-props";
import { neighborLots } from "../scene/backdrop/neighbor-lots";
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

describe("neighborLots", () => {
  it("has a lot for every neighbor in the city, and none moves when the café grows", () => {
    const small = neighborLots(planCity(10, 8));
    expect(small).toHaveLength(CITY_LOTS);
    expect(neighborLots(planCity(20, 18))).toEqual(small);
    expect(planCity(20, 18).roads).toEqual(planCity(10, 8).roads);
  });

  it("takes the place of the ordinary buildings, and only of those", () => {
    const city = planCity(10, 8);
    const lots = neighborLots(city);
    expect(cityProps(city, lots)).toHaveLength(cityProps(city).length - lots.length);
  });
});
