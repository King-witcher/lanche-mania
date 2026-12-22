import { describe, expect, it } from "vitest";
import { CITY_LOTS } from "@/modules/catalog";
import { assertCanFavorite, assignCityLots, type LotCandidate } from "./city-lots";
import { SocialError } from "./errors";

const person = (n: number, over: Partial<LotCandidate> = {}): LotCandidate => ({
  id: `id-${String(n).padStart(3, "0")}`,
  favorite: false,
  lastActiveAt: n,
  ...over,
});
const crowd = (count: number) => Array.from({ length: count }, (_, i) => person(i));

describe("assignCityLots", () => {
  it("com gente demais, ficam os favoritos e quem jogou por último", () => {
    const people = crowd(CITY_LOTS + 5);
    people[0] = person(0, { favorite: true, lastActiveAt: null });
    const lots = assignCityLots(people);

    expect(lots.size).toBe(CITY_LOTS);
    expect(lots.get("id-000")).toBe(0);
    const recent = people.slice(-(CITY_LOTS - 1)).map((p) => p.id);
    expect([...lots.keys()].slice(1)).toEqual(recent);
    expect([...lots.values()].sort((a, b) => a - b)).toEqual(Array.from({ length: CITY_LOTS }, (_, i) => i));
  });

  it("jogar de novo não faz as casas trocarem de lugar", () => {
    const before = assignCityLots(crowd(5));
    const after = assignCityLots(crowd(5).map((p, i) => (i === 0 ? { ...p, lastActiveAt: 999 } : p)));
    expect(after).toEqual(before);
  });
});

describe("assertCanFavorite", () => {
  it("há no máximo um favorito por lote", () => {
    const ids = crowd(CITY_LOTS).map((p) => p.id);
    expect(() => assertCanFavorite(ids.slice(1))).not.toThrow();
    expect(() => assertCanFavorite(ids)).toThrow(expect.objectContaining({ code: SocialError.favoriteLimit }));
  });
});
