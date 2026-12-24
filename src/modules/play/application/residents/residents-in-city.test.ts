import { describe, expect, it } from "vitest";
import { residentsInCity } from "./residents-in-city";

const at = (level: number) => ({ level });
const RESIDENTS = [at(50), at(10), at(26), at(38)];
const levelsFor = (playerLevel: number) => residentsInCity(RESIDENTS, playerLevel, 2).map(({ level }) => level);

describe("residentsInCity", () => {
  it("shows who the player catches up with next", () => {
    expect(levelsFor(1)).toEqual([10, 26]);
    expect(levelsFor(10)).toEqual([26, 38]);
  });

  it("fills the city with the last ones left behind", () => {
    expect(levelsFor(40)).toEqual([50, 38]);
    expect(levelsFor(99)).toEqual([50, 38]);
  });
});
